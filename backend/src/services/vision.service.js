import vision from '@google-cloud/vision';
import dotenv from 'dotenv';

dotenv.config();

let visionClient = null;

/**
 * Initialize Google Cloud Vision client
 */
const getVisionClient = () => {
  if (!visionClient && process.env.VISION_API_ENABLED === 'true') {
    try {
      visionClient = new vision.ImageAnnotatorClient({
        keyFilename: process.env.GOOGLE_APPLICATION_CREDENTIALS,
      });
      console.log('Google Cloud Vision API initialized');
    } catch (error) {
      console.error('Failed to initialize Vision API:', error.message);
    }
  }
  return visionClient;
};

/**
 * Vision Service for OCR and label detection
 */
class VisionService {
  /**
   * Perform OCR on an image
   */
  static async extractText(imageUrl) {
    const client = getVisionClient();
    
    if (!client) {
      console.warn('Vision API not enabled, skipping OCR');
      return { text: '', blocks: [] };
    }

    try {
      const [result] = await client.textDetection(imageUrl);
      const detections = result.textAnnotations;

      if (!detections || detections.length === 0) {
        return { text: '', blocks: [] };
      }

      // First annotation contains full text
      const fullText = detections[0]?.description || '';

      // Additional blocks for structured data
      const blocks = detections.slice(1).map(annotation => ({
        text: annotation.description,
        confidence: annotation.confidence || 0,
      }));

      return {
        text: fullText,
        blocks,
      };
    } catch (error) {
      console.error('OCR error:', error.message);
      return { text: '', blocks: [] };
    }
  }

  /**
   * Detect labels/objects in an image
   */
  static async detectLabels(imageUrl) {
    const client = getVisionClient();
    
    if (!client) {
      console.warn('Vision API not enabled, skipping label detection');
      return [];
    }

    try {
      const [result] = await client.labelDetection(imageUrl);
      const labels = result.labelAnnotations || [];

      return labels.map(label => ({
        description: label.description,
        score: label.score,
        topicality: label.topicality,
      }));
    } catch (error) {
      console.error('Label detection error:', error.message);
      return [];
    }
  }

  /**
   * Detect objects in an image
   */
  static async detectObjects(imageUrl) {
    const client = getVisionClient();
    
    if (!client) {
      return [];
    }

    try {
      const [result] = await client.objectLocalization(imageUrl);
      const objects = result.localizedObjectAnnotations || [];

      return objects.map(obj => ({
        name: obj.name,
        score: obj.score,
      }));
    } catch (error) {
      console.error('Object detection error:', error.message);
      return [];
    }
  }

  /**
   * Detect dominant colors
   */
  static async detectColors(imageUrl) {
    const client = getVisionClient();
    
    if (!client) {
      return [];
    }

    try {
      const [result] = await client.imageProperties(imageUrl);
      const colors = result.imagePropertiesAnnotation?.dominantColors?.colors || [];

      return colors.slice(0, 5).map(color => {
        const { red, green, blue } = color.color;
        return `rgb(${Math.round(red)},${Math.round(green)},${Math.round(blue)})`;
      });
    } catch (error) {
      console.error('Color detection error:', error.message);
      return [];
    }
  }

  /**
   * Comprehensive image analysis
   */
  static async analyzeImage(imageUrl) {
    const client = getVisionClient();
    
    if (!client) {
      return {
        text: '',
        labels: [],
        objects: [],
        colors: [],
      };
    }

    try {
      const [result] = await client.annotateImage({
        image: { source: { imageUri: imageUrl } },
        features: [
          { type: 'TEXT_DETECTION' },
          { type: 'LABEL_DETECTION' },
          { type: 'OBJECT_LOCALIZATION' },
          { type: 'IMAGE_PROPERTIES' },
        ],
      });

      const text = result.textAnnotations?.[0]?.description || '';
      
      const labels = (result.labelAnnotations || []).map(label => ({
        description: label.description,
        score: label.score,
      }));

      const objects = (result.localizedObjectAnnotations || []).map(obj => ({
        name: obj.name,
        score: obj.score,
      }));

      const colors = (result.imagePropertiesAnnotation?.dominantColors?.colors || [])
        .slice(0, 5)
        .map(color => {
          const { red, green, blue } = color.color;
          return `rgb(${Math.round(red)},${Math.round(green)},${Math.round(blue)})`;
        });

      return { text, labels, objects, colors };
    } catch (error) {
      console.error('Image analysis error:', error.message);
      return {
        text: '',
        labels: [],
        objects: [],
        colors: [],
      };
    }
  }
}

export default VisionService;
