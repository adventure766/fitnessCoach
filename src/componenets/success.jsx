import React from "react";
import { TiTickOutline } from "react-icons/ti";
import { IoCheckmarkCircleSharp } from "react-icons/io5";
import { useState,useEffect } from "react";
import { IoMdClose } from "react-icons/io";

import './style.css'
const SucessMessage = ({ falseOrTrue, onClick, message }) => {
    if (!falseOrTrue) return null;

    return (
        <div className="message">
            <h1 className="tick-icon"><IoCheckmarkCircleSharp /></h1>
            <h3>{message || "Registration Successfull"} <span onClick={onClick}><IoMdClose /></span></h3>
        </div>
    );
}

export default SucessMessage