# Journal - Sushain Sharma (1024030439)

Individual contribution log for the RiskTrace project.

---

## Week 1 - Group Formation and Project Ideation

The team was formed and we kicked off the ideation phase. We held brainstorming sessions to explore different project directions before converging on the idea of RiskTrace, a supply chain risk analysis tool for open-source dependencies.

- Participated in brainstorming sessions with all team members to evaluate and finalize the project idea
- Practiced and prepared for the project pitch presentation along with the team

---

## Week 2 - Elevator Pitch

The elevator pitch was delivered in class. All three team members presented different aspects of the project to give a comprehensive overview.

- Presented the elevator pitch in class along with Shaurya and Abhishek

---

## Week 3 - Finding Dataset, Proposal, and Repository Setup

This week was about laying the groundwork. We gathered the necessary content for the proposal and started organizing the project documentation.

- Researched and collected raw content for the project proposal along with Abhishek, covering background research, related work, and technical details

---

## Week 4 - Minor Revisions and Architecture

The proposal was revised based on the teacher's suggestions and converted into a formal format.

- Implemented the edits suggested by the teacher and prepared the LaTeX version of the project proposal for formal submission

---

## Week 5 - UML Diagrams

We worked on documenting the system design through UML diagrams to clearly represent the data flow and system interactions.

- Created the Data Flow diagrams showing the high-level system context and the primary process decomposition

---

## Week 6 - Code Implementation Start

The transition from design to development began this week. Remaining documentation was also cleaned up.

- Made edits and corrections to the UML diagrams based on review feedback along with Shaurya

---

## Week 7 - Implementation and Documentation

Phase 6 of the project focused on completing the remaining documentation artifacts and implementation tasks.

- Implemented the project Gantt chart and milestone tracking along with Abhishek and Shaurya

---

## Weeks 8-10 - Improvement Planning

The first prototype was reviewed to identify the improvements needed for the next stage. The MST weeks were mainly reserved for examinations.

- Assisted Shaurya in reviewing the improvement plan and discussing the ML-based vulnerability classification approach

---

## Week 11 - Data Preprocessing and Model Development

The focus shifted to preparing the selected vulnerability dataset for machine learning.

- Reviewed the dataset selected by Shaurya and Abhishek and prepared it for model training
- Worked on data cleaning, feature engineering, exploratory analysis and handling the class imbalance
- Prepared the temporal training, validation and test splits and trained the Logistic Regression baseline

---

## Weeks 12-13 - XGBoost Training and Evaluation

The ML component was developed further and evaluated against the baseline model. The buffer week is included in this entry.

- Trained and tuned the XGBoost classifier and compared its performance with Logistic Regression with inputs from Shaurya and Abhishek
- Worked on threshold selection and reviewed precision, recall, ROC-AUC and prediction errors
- Exported the trained model pipeline and its configuration for application integration

---

## Week 14 - ML Microservice and Integration

The trained model was prepared for use within the existing RiskTrace application.

- Developed the Python FastAPI ML service to load the trained pipeline and return prediction results
- Worked with Abhishek and Shaurya on connecting the ML service with the repository scanning workflow
- Assisted Abhishek with the database changes needed to store the ML prediction information
- Worked on the ML service container configuration

---

## Weeks 15-16 - ML Service Testing and Deployment Configuration

The focus was on reviewing the behaviour of the ML component within the second prototype. Work around the Diwali break is included in this entry.

- Assisted Abhishek in reviewing ML prediction handling, fallback behaviour and relevant test cases
- Worked with the team on the ML service deployment configuration and communication between services
- Reviewed the interpretation of KEV-like predictions to distinguish them from confirmed exploitation information

---

## Weeks 17-18 - Final ML Documentation and Submission

The final stage focused on documenting the ML component and preparing the remaining submission material.

- Contributed the dataset preparation, training methodology, model configuration and evaluation results to the final report
- Assisted Shaurya with reviewing the LaTeX documentation and ML-related presentation content
- Reviewed the model artifacts and ML service setup instructions for the final submission
- Worked with the team on the individual journal updates and final submission preparation
