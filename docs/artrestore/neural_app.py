"""ReImage AI neural inference companion. Run with Python 3.10."""
import gradio as gr
import tensorflow as tf
import tensorflow_hub as hub
import numpy as np
from PIL import Image
from functools import lru_cache

@lru_cache(maxsize=1)
def model():
    return hub.load("https://tfhub.dev/captain-pool/esrgan-tf2/1")

def restore(image):
    if image is None:
        raise gr.Error("Upload an image first.")
    original = image.convert("RGB")
    working = original.copy()
    working.thumbnail((512, 512))
    w, h = working.size
    if min(w,h)<4:
        raise gr.Error("Image must be at least four pixels on each side.")
    working = working.crop((0,0,w-w%4,h-h%4))
    x = tf.convert_to_tensor(np.asarray(working), dtype=tf.float32)[None,...]
    y = model()(x)
    result = Image.fromarray(tf.cast(tf.clip_by_value(y[0],0,255),tf.uint8).numpy())
    return original, result, f"ESRGAN pretrained inference: {working.width} × {working.height} → {result.width} × {result.height}. Generated texture is estimated."

with gr.Blocks(title="ReImage AI — ESRGAN") as app:
    gr.Markdown("# ReImage AI — pretrained ESRGAN\nTensorFlow Hub captain-pool/esrgan-tf2/1. Neural 4× super-resolution; not face inpainting.")
    upload=gr.Image(type="pil",label="Upload photograph or artwork",height=300)
    run=gr.Button("Generate neural restoration",variant="primary")
    with gr.Row():
        before=gr.Image(label="Original",scale=1)
        after=gr.Image(label="ESRGAN result",scale=2)
    status=gr.Textbox(label="Model and dimensions",interactive=False)
    run.click(restore,upload,[before,after,status])
if __name__=="__main__":
    app.launch()
