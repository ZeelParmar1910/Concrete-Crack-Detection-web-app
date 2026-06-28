// Static model + dataset data (mirrors the FastAPI /api/stats payload).
// Used for instant render; the live demo fetches predictions from the backend.

export const GITHUB_URL =
  'https://github.com/ZeelParmar1910/Concrete-Crack-Detection-Using-CNNs'
export const KAGGLE_URL =
  'https://www.kaggle.com/datasets/arunrk7/surface-crack-detection'

export const MODELS = [
  {
    key: 'mobilenet',
    name: 'MobileNetV2',
    tag: 'Best Accuracy',
    accent: 'safety',
    accuracy: 99.93,
    precision: 99.93,
    recall: 99.93,
    f1: 99.93,
    auc: 1.0,
    params: '2.6M',
    inference: 127.1,
    train: '11 min 54 s',
    blurb:
      'ImageNet transfer learning with two-phase fine-tuning. Highest accuracy and a perfect AUC-ROC of 1.0000.',
  },
  {
    key: 'custom_cnn',
    name: 'Custom CNN',
    tag: 'Most Efficient',
    accent: 'safe',
    accuracy: 99.9,
    precision: 99.87,
    recall: 99.93,
    f1: 99.9,
    auc: 0.9999,
    params: '456K',
    inference: 20.3,
    train: '17 min 12 s',
    blurb:
      'Built from scratch — 4 conv blocks, only 456K parameters. 6.3× faster inference than transfer models. Ideal for edge / drone deployment.',
  },
  {
    key: 'resnet50',
    name: 'ResNet50',
    tag: 'Deepest',
    accent: 'concrete',
    accuracy: 99.48,
    precision: 99.73,
    recall: 99.23,
    f1: 99.48,
    auc: 0.9999,
    params: '24.1M',
    inference: 115.4,
    train: '41 min 0 s',
    blurb:
      '53× more parameters than the Custom CNN, yet the lowest accuracy and highest false-negative rate — depth alone does not win here.',
  },
]

export const DATASET = {
  name: 'Surface Crack Detection',
  source: 'Kaggle · Özgenel (2019)',
  total: '40,000',
  perClass: '20,000',
  classes: 2,
  size: '227×227 → 224×224',
  split: '70 / 15 / 15',
}

export const RESEARCH_QUESTIONS = [
  'How accurately can CNNs detect concrete cracks on a public dataset?',
  'Custom CNN or transfer learning — which balances accuracy and efficiency?',
  'How do preprocessing & augmentation affect class-wise performance?',
  'Do Grad-CAM & SHAP confirm the model looks at the actual crack?',
  'What are the real-world failure modes and deployment risks?',
]

export const SAMPLES = [
  { src: '/samples/crack_1.jpg', label: 'Crack' },
  { src: '/samples/crack_2.jpg', label: 'Crack' },
  { src: '/samples/nocrack_1.jpg', label: 'No Crack' },
  { src: '/samples/nocrack_2.jpg', label: 'No Crack' },
]
