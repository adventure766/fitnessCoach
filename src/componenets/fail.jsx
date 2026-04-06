import React from "react";
import { FaCircleXmark } from "react-icons/fa6";
import { IoMdClose } from "react-icons/io";
import './style.css'

const FailMessage = ({ falseOrTrue, onClick, message }) => {
    if (!falseOrTrue) return null;

    return (
        <div className="message" style={{ borderColor: "rgb(209, 0, 0)" }}>
            <h1 className="tick-icon fail"><FaCircleXmark /></h1>
            <h3>{message || "Something went wrong"} <span onClick={onClick}><IoMdClose /></span></h3>
        </div>
    );
}

export default FailMessage;
