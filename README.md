# Smart Crop Protection | PlantCare AI

An ML-based plant disease detection system that uses the **DINOv2 (ViT-S/14) model** with an MLP classifier to identify plant diseases from leaf images. The application provides disease predictions and confidence scores through a web interface.

live link : https://plantcare-frontend-rho.vercel.app

backend : https://smart-crop-protection-production.up.railway.app?utm_source=chatgpt.com

## Project Features

- Upload plant leaf images for disease detection
- Identify plant and disease categories
- Detect healthy and diseased leaves
- Display prediction confidence scores
- User registration and login
- PostgreSQL database integration
- React frontend with FastAPI backend

## Machine Learning Model

- **Model:** DINOv2 (ViT-S/14)
- **Classifier:** MLP (Multi-Layer Perceptron)
- **Approach:** Transfer Learning with Frozen Feature Extraction
- **Framework:** PyTorch
- **Feature Dimension:** 384
- **Number of Classes:** 215

### Dataset Details

| Dataset Split | Number of Images |
|---|---:|
| Training | 101,234 |
| Validation | 21,702 |
| Testing | 21,815 |
| **Total** | **144,751** |

### Model Performance

| Metric | Result |
|---|---:|
| Test Accuracy | 88.63% |
| Weighted F1-Score | Approximately 0.89 |
| Macro F1-Score | Approximately 0.61 |

*Performance is based on the project's held-out test dataset.*

## Technologies Used

**Machine Learning**
- Python
- PyTorch
- DINOv2
- MLP Classifier
- Scikit-learn
- Torchvision

**Backend**
- FastAPI
- Python
- Uvicorn
- SQLAlchemy

**Frontend**
- React.js
- JavaScript
- HTML
- CSS
- Vite

**Database**
- PostgreSQL
- pgAdmin 4

**Data Processing**
- NumPy
- Pandas
- Pillow
- Matplotlib

## Project Workflow

1. Dataset collection and inspection
2. Image preprocessing
3. DINOv2 feature extraction
4. MLP classifier training
5. Model validation and evaluation
6. Saving the trained model
7. Integrating the model with FastAPI
8. Connecting the React frontend
9. Displaying disease predictions and confidence scores

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/saiganesh640/smart-crop-protection-
cd smart-crop-protection-
```

### 2. Create a Virtual Environment

```bash
python -m venv venv
```

Activate it on Windows PowerShell:

```powershell
.\venv\Scripts\Activate.ps1
```

### 3. Install Python Dependencies

```bash
python -m pip install --upgrade pip
pip install -r requirements.txt
```

### 4. Configure PostgreSQL

- Install PostgreSQL and pgAdmin 4.
- Create a database named `plantcare_db`.
- Configure the database connection details in the project's `.env` file.

Example configuration:

```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=plantcare_db
DB_USER=postgres
DB_PASSWORD=your_postgresql_password
```

Use the environment variable names expected by the backend code. Never upload your `.env` file or database credentials to GitHub.

### 5. Start the Backend

From the project root directory:

```bash
python -m uvicorn app:app --host 127.0.0.1 --port 8000
```

Backend URL:

`http://127.0.0.1:8000`

API Documentation:

`http://127.0.0.1:8000/docs`

### 6. Start the Frontend

Open another terminal:

```bash
cd plantcare-frontend
npm install
npm run dev
```

Frontend URL:

`http://localhost:5173`

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/signup` | Register a new user |
| POST | `/auth/login` | User login |
| GET | `/auth/me` | Get logged-in user |
| POST | `/auth/logout` | User logout |
| POST | `/predict` | Predict plant disease |

## Dataset

The dataset contains 144,751 valid leaf images across 215 plant disease and healthy-condition classes.

The dataset is not included in this repository. It can be obtained separately from the authorized download source:

[Download Dataset](https://zenodo.org/records/18214758)

## Future Improvements

- Improve prediction accuracy
- Improve classification of underrepresented classes
- Evaluate the model on real-world leaf images
- Add explainable AI features
- Deploy the application to a cloud platform

## Project Status

The machine learning model has been trained and evaluated. The FastAPI backend, PostgreSQL authentication, and React frontend are integrated.

## Author

**Sai Ganesh**

GitHub: [saiganesh640](https://github.com/saiganesh640)

Project Repository: [Smart Crop Protection](https://github.com/saiganesh640/smart-crop-protection-)

---

**Smart Crop Protection | ML-Based Plant Disease Detection**
