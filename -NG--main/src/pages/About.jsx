import React from "react";
import { motion } from "framer-motion";
import "./About.css";

const About = () => {
  const sections = [
    {
      id: 1,
      title: "🌱 Introduction",
      text: "Discover the essence of knowledge graphs and their role in structuring medical data.",
    },
    {
      id: 2,
      title: "AI Integration",
      text: "Once you upload your file, our system will automatically suggest the most pertinent relationships between the data to make your experience easier and more efficient.",
    },
    {
      id: 3,
      title: "Database:",
      text: "Our platform connects directly to the Neo4j graph database, giving you the flexibility to explore and interact with your graph across different environments.",
    },
  ];

  return (
    <div className="about-container">
      {sections.map((section, index) => (
        <motion.div
          key={section.id}
          className={`about-section section${section.id}`}
          initial={{ opacity: 0, scale: 0.8, y: 50 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          whileHover={{ scale: 1.10 }}
          transition={{
            delay: index * 0.1, // espace entre les apparitions
            duration: 0.3,
            ease: "easeOut",
          }}
        >
          <h2>{section.title}</h2>
          <p>{section.text}</p>
        </motion.div>
      ))}
    </div>
  );
};

export default About;
