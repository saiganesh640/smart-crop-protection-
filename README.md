# PlantCare AI – Smart Crop Protection

A deep learning-based plant disease detection system using **DINOv2 (ViT-S/14)** to extract visual features from leaf images and classify them into different plant disease categories.

PlantCare AI is an AI-powered web application that detects plant diseases from leaf images using a DINOv2 feature extractor with an MLP classifier, integrated with a React frontend, FastAPI backend, and PostgreSQL database.

## Project Overview

PlantCare AI analyzes uploaded leaf images and predicts the corresponding plant disease or healthy condition. It provides prediction results and confidence scores through a web interface.

### Key Features

- Upload plant leaf images.
- Identify plant and disease categories.
- Predict healthy or diseased conditions.
- Display prediction confidence.
- User registration and login authentication.
- PostgreSQL database for user and session management.
- REST API integration between React and FastAPI.

## Machine Learning Model

- **Architecture:** DINOv2 ViT-S/14 + MLP Classifier
- **Approach:** Transfer Learning / Frozen Feature Extraction
- **Framework:** PyTorch
- **Feature Dimension:** 384
- **Number of Classes:** 215
- **Training Images:** 101,234
- **Validation Images:** 21,702
- **Test Images:** 21,815

### Model Performance

| Metric | Result |
|---|---:|
| Test Accuracy | 88.63% |
| Weighted F1-Score | Approximately 0.89 |
| Macro F1-Score | Approximately 0.61 |

*Results are from the project's held-out test split. Further evaluation on independent real-world images is recommended.*

## Project Structure

```text
smart-crop-protection-main/
│
├── app.py
├── predict.py
├── count_dataset.py
├── requirements.txt
├── .gitignore
├── README.md
├── output.png
│
├── models/
│   └── plant_disease_model.pth
│
├── notebooks/
│   ├── plant_disease_dinov2.ipynb
│   └── outputs/
│       ├── class_distribution.csv
│       ├── class_performance.csv
│       ├── class_summary.csv
│       ├── dataset_manifest.csv
│       ├── train.csv
│       ├── validation.csv
│       ├── test.csv
│       └── weak_class_errors.csv
│
├── plantcare-frontend/
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   ├── vite.config.js
│   └── src/
│       ├── App.jsx
│       ├── App.css
│       ├── Auth.jsx
│       ├── DatabasePage.jsx
│       ├── Icons.jsx
│       ├── Extra.css
│       ├── Pro.css
│       ├── index.css
│       └── main.jsx
│
└── src/
    ├── analyze_errors.py
    ├── check_class_balance.py
    ├── check_leakage.py
    ├── evaluate.py
    ├── evaluate_weighted.py
    ├── inspect_dataset.py
    ├── preprocess.py
    ├── train.py
    └── visualize_errors.py
```

## Technologies Used

### Machine Learning & Deep Learning
- Python
- PyTorch
- DINOv2
- MLP Classifier
- Torchvision
- Scikit-learn

### Backend
- FastAPI
- Uvicorn
- Python
- SQLAlchemy / Psycopg-compatible PostgreSQL connectivity

### Frontend
- React.js
- JavaScript
- HTML
- CSS
- Vite

### Database
- PostgreSQL
- pgAdmin 4

### Data Processing
- NumPy
- Pandas
- Pillow
- Matplotlib

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/saiganesh640/smart-crop-protection-main.git

cd smart-crop-protection-main
```

### 2. Create a Virtual Environment

```bash
python -m venv venv
```

### 3. Activate the Virtual Environment

**Windows PowerShell:**

```powershell
.\venv\Scripts\Activate.ps1
```

**Windows Command Prompt (CMD):**

```cmd
venv\Scripts\activate.bat
```

### 4. Install Backend Dependencies

With the virtual environment activated:

```bash
python -m pip install --upgrade pip

pip install -r requirements.txt
```

### 5. Download the Dataset

The company dataset is not included in this public repository.

**Dataset Download:** [Insert authorized dataset download link here]

After downloading, extract the dataset into the `dataset/` directory in the project root.

### 6. Configure PostgreSQL

Install PostgreSQL and pgAdmin 4.

Create a database named:

```sql
CREATE DATABASE plantcare_db;
```

Connect to `plantcare_db` in pgAdmin and create the authentication tables:

```sql
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    salt TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE sessions (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token_hash TEXT UNIQUE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_sessions_token
ON sessions(token_hash);
```

### 7. Configure Environment Variables

Create a `.env` file in the project root:

```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=plantcare_db
DB_USER=postgres
DB_PASSWORD=your_postgresql_password
```

Replace the password with your own PostgreSQL password.

**Important:** Never upload your `.env` file or database credentials to GitHub.

### 8. Start the FastAPI Backend

From the project root, with the virtual environment activated:

```bash
python -m uvicorn app:app --host 127.0.0.1 --port 8000
```

Backend:

http://127.0.0.1:8000

API Documentation:

http://127.0.0.1:8000/docs

### 9. Start the React Frontend

Open another terminal:

```bash
cd plantcare-frontend

npm install

npm run dev
```

Frontend:

http://localhost:5173

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Backend health check |
| POST | `/auth/signup` | Register a new user |
| POST | `/auth/login` | Authenticate a user |
| GET | `/auth/me` | Retrieve logged-in user |
| POST | `/auth/logout` | Log out a user |
| POST | `/predict` | Predict plant disease |

## Model Workflow

1. Dataset inspection and validation.
2. Image preprocessing and augmentation.
3. DINOv2 feature extraction.
4. Training the MLP classifier.
5. Validation and model selection.
6. Model evaluation and error analysis.
7. Saving the trained model.
8. Loading the model through FastAPI.
9. Sending leaf images from React to FastAPI.
10. Displaying disease predictions and confidence scores.

## Dataset Information

The project dataset contains:

- 144,751 valid leaf images.
- 215 disease and healthy-condition classes.
- Training, validation, and testing splits.
- No corrupted images detected in the recorded dataset inspection.

The dataset is excluded from this repository because it contains company data. It must be obtained separately through the authorized download link.

## Future Improvements

- Improve classification of underrepresented disease classes.
- Evaluate the model on independent real-world images.
- Add explainable AI using Grad-CAM or suitable visual explanations.
- Improve class imbalance handling.
- Deploy the application to a cloud platform.

## Project Status

**Machine learning model trained and evaluated. FastAPI backend, PostgreSQL authentication, and React frontend integrated.**

PlantCare AI combines Deep Learning, computer vision, REST API development, database management, and frontend engineering to deliver an end-to-end plant disease detection application.
