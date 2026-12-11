
from pathlib import Path
import torch
import torch.nn as nn
from PIL import Image
from torchvision import transforms

DEVICE = torch.device("cuda" if torch.cuda.is_available() else "cpu")

BASE_DIR = Path(__file__).resolve().parent
MODEL_PATH = BASE_DIR / "models" / "plant_disease_model.pth"

# load the saved model details
checkpoint = torch.load(
    MODEL_PATH,
    map_location=DEVICE,
    weights_only=False
)

classes = checkpoint["classes"]

# load the dinov2 backbone
backbone = torch.hub.load(
    "facebookresearch/dinov2",
    checkpoint["backbone_name"],
    skip_validation=True
).to(DEVICE)

backbone.eval()

# create the classifier with the same layers used during training
classifier = nn.Sequential(
    nn.Linear(384, 512),
    nn.ReLU(),
    nn.Dropout(0.3),
    nn.Linear(512, checkpoint["num_classes"])
).to(DEVICE)

classifier.load_state_dict(checkpoint["classifier_state_dict"])
classifier.eval()

# resize and normalize images before prediction
transform = transforms.Compose([
    transforms.Resize((224, 224)),
    transforms.ToTensor(),
    transforms.Normalize(
        mean=checkpoint["normalization_mean"],
        std=checkpoint["normalization_std"]
    )
])

def predict_image(image_path):
    image = Image.open(image_path).convert("RGB")
    tensor = transform(image).unsqueeze(0).to(DEVICE)

    with torch.no_grad():
        features = backbone(tensor)
        outputs = classifier(features)
        probabilities = torch.softmax(outputs, dim=1)
        confidence, predicted_idx = probabilities.max(dim=1)

    disease = classes[predicted_idx.item()]

    return {
        "plant": disease.split("_")[0].capitalize(),
        "disease": disease,
        "confidence": round(confidence.item() * 100, 2)
    }
