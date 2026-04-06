import React, { useState, useEffect } from "react";
import { GiMuscleUp } from "react-icons/gi";
import "./PageLoader.css";

const QUOTES = [
  "The only bad workout is the one that didn't happen.",
  "Push yourself because no one else is going to do it for you.",
  "Your body can stand almost anything. It's your mind you have to convince.",
  "Success starts with self-discipline.",
  "Don't stop when you're tired. Stop when you're done.",
  "Take care of your body. It's the only place you have to live.",
  "Fitness is not about being better than someone else. It's about being better than you used to be.",
  "The pain you feel today will be the strength you feel tomorrow.",
  "A one-hour workout is 4% of your day. No excuses.",
  "Your health is an investment, not an expense.",
  "Sweat is just fat crying.",
  "Be stronger than your excuses.",
  "It never gets easier. You just get stronger.",
  "Believe in yourself and all that you are.",
  "Small steps every day lead to big results.",
];

const PageLoader = () => {
  const [quoteIndex, setQuoteIndex] = useState(() =>
    Math.floor(Math.random() * QUOTES.length)
  );
  const [fade, setFade]             = useState(true);
  const [slowConn, setSlowConn]     = useState(false);

  useEffect(() => {
    // rotate quotes
    const interval = setInterval(() => {
      setFade(false);
      setTimeout(() => {
        setQuoteIndex((i) => (i + 1) % QUOTES.length);
        setFade(true);
      }, 400);
    }, 3000);

    // show friendly message if loading takes more than 3s (Supabase cold start)
    const slowTimer = setTimeout(() => setSlowConn(true), 3000);

    return () => {
      clearInterval(interval);
      clearTimeout(slowTimer);
    };
  }, []);

  return (
    <div className="pl-wrapper">
      <div className="pl-content">
        <div className="pl-logo-ring">
          <div className="pl-logo-icon"><GiMuscleUp /></div>
        </div>

        <div className="pl-brand">AI Fitness Coach</div>

        <div className="pl-bar-track">
          <div className="pl-bar-fill" />
        </div>

        {slowConn ? (
          <p className="pl-slow">
            Waking up the server... this takes a few seconds on first load ☕
          </p>
        ) : (
          <p className={`pl-quote ${fade ? "visible" : "hidden"}`}>
            "{QUOTES[quoteIndex]}"
          </p>
        )}
      </div>
    </div>
  );
};

export default PageLoader;
