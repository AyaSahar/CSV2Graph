import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { DotLottieReact } from '@lottiefiles/dotlottie-react';
import "./circleInteraction.css";

const data = [
  {
    title: "what's Knowledge Graph ",
    description:
      "A KG is a graph-based data structure that links entities and relationships to help systems like chatbots understand and respond more effectively.",
   
    animation: "https://lottie.host/7a946dfb-f372-4878-9b23-c9e359d47d65/pcNh9g14XJ.lottie"
  },
  {
    title: "Key concepts of KG",
    description:
      "Nodes represent entities; edges show relationships, which can be directional and weighted.",
    
    animation: "https://lottie.host/782e8f2e-2cd0-4d28-a395-700d4a1b482b/9cUZD2eGYi.lottie"
  },
  {
    title: "What's used for?",
    description:
      "The tool converts CSV/OWL files into interactive graphs, making complex data easier to explore and understand.",
    
    animation: "https://lottie.host/133d21ad-5c33-42b2-811e-c56995f7a0fa/8GF4cydWc0.lottie"
  },
  {
    title: "AI Integration with Knowledge Graphs",
    description:
      "AI enhances KGs by enabling context-aware answers, predictions, and automatic extraction of knowledge from unstructured data.",
    
    animation: "https://lottie.host/13ad5435-2386-4f25-8f6c-c3266ac2e2f3/ZzeaEwxRyC.lottie"
  },
  {
    title: "Now that you know what a knowledge graph is, ready to give it a try? Let’s dive in and explore your data like never before!",
    animation: "https://lottie.host/dcff7e8a-4e24-4dc6-8569-31e9dc16c312/DU9AbwtFHb.lottie"
  },
];

const TOTAL_DECORATIVE = 60;
const RADIUS = 190;

const CircleInteraction = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [previousIndex, setPreviousIndex] = useState(0);
  const [animatingDots, setAnimatingDots] = useState([]);

  const handleClick = (index) => {
    if (index === activeIndex) return;
    setPreviousIndex(activeIndex);
    setActiveIndex(index);
    animateIntermediateDots(activeIndex, index);
  };

  const animateIntermediateDots = (from, to) => {
    const mainCount = data.length;
    const step = Math.floor(TOTAL_DECORATIVE / mainCount);
    let start = from * step;
    let end = to * step;
  
    // Distance dans les deux sens
    let clockwise = (end - start + TOTAL_DECORATIVE) % TOTAL_DECORATIVE;
    let counterClockwise = (start - end + TOTAL_DECORATIVE) % TOTAL_DECORATIVE;
  
    let path = [];
  
    // Choisir le plus court chemin
    if (clockwise <= counterClockwise) {
      for (let i = 1; i <= clockwise; i++) {
        path.push((start + i) % TOTAL_DECORATIVE);
      }
    } else {
      for (let i = 1; i <= counterClockwise; i++) {
        path.push((start - i + TOTAL_DECORATIVE) % TOTAL_DECORATIVE);
      }
    }
  
    setAnimatingDots([]);
  
    path.forEach((dotIndex, i) => {
      setTimeout(() => {
        setAnimatingDots((prev) => [...prev, dotIndex]);
      }, i * 60);
    });
  
    setTimeout(() => setAnimatingDots([]), path.length * 60 + 500);
  };
  

  return (
    <motion.div
      className="circle-container"
      animate={{ backgroundColor: data[activeIndex].bgColor }}
      transition={{ duration: 0.8, ease: "easeInOut" }}
    >
      <div className="circle">
        {[...Array(TOTAL_DECORATIVE)].map((_, i) => {
          const angle = (360 / TOTAL_DECORATIVE) * i;
          const x = RADIUS * Math.cos((angle * Math.PI) / 180);
          const y = RADIUS * Math.sin((angle * Math.PI) / 180);
          const isAnimating = animatingDots.includes(i);

          return (
            <motion.div
              key={`decorative-${i}`}
              className={`decorative-dot ${isAnimating ? "animated" : ""}`}
              style={{ transform: `translate(${x}px, ${y}px)` }}
              animate={{ backgroundColor: isAnimating ? "#42a5f5" : "#fff" }}
              transition={{ duration: 0.3 }}
            />
          );
        })}

        {data.map((item, i) => {
          const angle = (360 / data.length) * i;
          const x = RADIUS * Math.cos((angle * Math.PI) / 180);
          const y = RADIUS * Math.sin((angle * Math.PI) / 180);
          return (
            <button
              key={`main-${i}`}
              className={`dot ${activeIndex === i ? "active" : ""}`}
              style={{
                transform: `translate(${x}px, ${y}px)`,
                backgroundColor: item.bgColor,
              }}
              onClick={() => handleClick(i)}
            />
          );
        })}

        <div className="center-animation">
          {activeIndex < data.length && data[activeIndex].animation && (
            <DotLottieReact
              src={data[activeIndex].animation}
              loop
              autoplay
            />
          )}
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={activeIndex}
          className="content"
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -50 }}
          transition={{ duration: 0.5 }}
        >
          <h2>{data[activeIndex].title}</h2>
          <p>{data[activeIndex].description}</p>
        </motion.div>
        {/* Barres horizontales en haut */}
        <motion.div
         className="bars-container"
         initial={{ opacity: 0, y: 0 }}
         animate={{ opacity: 1, y: 0 }}
         transition={{ duration: 0.6 }}
        >
       {data.map((_, i) => (
    <motion.div
      key={`bar-${i}`}
      className="bar"
      onClick={() => handleClick(i)}
      animate={{
        width: activeIndex === i ? "60px" : "30px",
        backgroundColor: activeIndex === i ? "#fff" : "#fff",
      }}
      transition={{ duration: 0.5 }}
    />
  ))}

         </motion.div>


      </AnimatePresence>
    </motion.div>
  );
};

export default CircleInteraction;
