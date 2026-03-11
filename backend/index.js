const express = require("express");
const mongoose = require("mongoose");
require("dotenv").config();

const app = express();
app.use(express.json());

/* ======================
   MongoDB Connection
====================== */

mongoose.connect(process.env.MONGO_URI)
.then(() => {
    console.log("MongoDB Connected Successfully");

    app.listen(process.env.PORT || 5000, () => {
        console.log(`Server running on port ${process.env.PORT || 5000}`);
    });
})
.catch((err) => {
    console.log("MongoDB Connection Error:", err);
});


/* ======================
   Employee Schema
====================== */

const employeeSchema = new mongoose.Schema({

    employeeId:{
        type:String,
        default: () => "EMP" + Date.now(),
        unique:true
    },

    fullName:{
        type:String,
        required:true
    },

    email:{
        type:String,
        required:true,
        unique:true
    },

    phoneNumber:{
        type:String,
        required:true
    },

    department:{
        type:String,
        required:true,
        enum:["HR","IT","Finance","Marketing"]
    },

    designation:{
        type:String,
        required:true
    },

    salary:{
        type:Number,
        required:true,
        min:0
    },

    dateOfJoining:{
        type:Date,
        required:true
    },

    employmentType:{
        type:String,
        enum:["Full-time","Part-time","Contract"],
        required:true
    },

    status:{
        type:String,
        enum:["Active","Inactive"],
        default:"Active"
    }

},{timestamps:true});

const Employee = mongoose.model("Employee",employeeSchema);


/* ======================
   CREATE EMPLOYEE
====================== */

app.post("/employees", async (req,res) =>{
try{

    const employee = new Employee(req.body);
    await employee.save();

    res.status(201).json(employee);

}catch(err){
    console.error(err);
    res.status(500).json({error: err.message});
}
});


/* ======================
   GET ALL EMPLOYEES
====================== */

app.get("/employees", async(req,res)=>{
try{

    const employees = await Employee.find();
    res.status(200).json(employees);

}catch(err){
    res.status(500).json({error: err.message});
}
});


/* ======================
   SEARCH EMPLOYEE
====================== */

app.get("/employees/search", async(req,res)=>{
try{

    const {name, department} = req.query;

    let query = {};

    if(name){
        query.fullName = {$regex:name,$options:"i"};
    }

    if(department){
        query.department = department;
    }

    const employees = await Employee.find(query);

    res.status(200).json(employees);

}catch(err){
    res.status(500).json({error: err.message});
}
});


/* ======================
   GET EMPLOYEE BY ID
====================== */

app.get("/employees/:id", async(req,res)=>{
try{

    const employee = await Employee.findById(req.params.id);

    if(!employee){
        return res.status(404).json({message:"Employee not found"});
    }

    res.status(200).json(employee);

}catch(err){
    res.status(500).json({error: err.message});
}
});


/* ======================
   UPDATE EMPLOYEE
====================== */

app.put("/employees/:id", async(req,res)=>{
try{

    const employee = await Employee.findByIdAndUpdate(
        req.params.id,
        req.body,
        {new:true,runValidators:true}
    );

    if(!employee){
        return res.status(404).json({message:"Employee not found"});
    }

    res.status(200).json(employee);

}catch(err){
    res.status(500).json({error: err.message});
}
});


/* ======================
   DELETE EMPLOYEE
====================== */

app.delete("/employees/:id", async(req,res)=>{
try{

    const employee = await Employee.findByIdAndDelete(req.params.id);

    if(!employee){
        return res.status(404).json({message:"Employee not found"});
    }

    res.status(200).json({message:"Employee deleted successfully"});

}catch(err){
    res.status(500).json({error: err.message});
}
});