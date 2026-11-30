require("dotenv").config();
const express = require("express");
const app = require("./src/app");
const connectDB = require("./src/config/db");
// const { testGemini } = require("./src/service/gemini.service");

// testGemini();

connectDB();

app.listen(3000, () => {
  console.log("Server is runing on port 3000");
});
