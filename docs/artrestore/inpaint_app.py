import gradio as gr
import torch
from diffusers import AutoPipelineForInpainting
from PIL import Image, ImageChops, ImageFilter
from functools import lru_cache

MODEL = "stable-diffusion-v1-5/stable-diffusion-inpainting"
@lru_cache(maxsize=1)
def pipeline():
    device = "cuda" if torch.cuda.is_available() else "cpu"
    return AutoPipelineForInpainting.from_pretrained(MODEL, torch_dtype=torch.float16 if device=="cuda" else torch.float32).to(device)

def reconstruct(editor, prompt, seed):
    if not editor or editor["background"] is None:
        raise gr.Error("Upload a photo and paint the missing area.")
    original = editor["background"].convert("RGB")
    mask = Image.new("L", original.size)
    for layer in editor["layers"]:
        mask = ImageChops.lighter(mask, layer.convert("RGBA").getchannel("A"))
    if not mask.getbbox():
        raise gr.Error("Paint the missing area first.")
    box = mask.getbbox()
    pad = max(64, int(max(box[2]-box[0],box[3]-box[1])*0.6))
    crop = (max(0,box[0]-pad),max(0,box[1]-pad),min(original.width,box[2]+pad),min(original.height,box[3]+pad))
    source = original.crop(crop)
    selected = mask.crop(crop)
    size = (512,512)
    pipe = pipeline()
    result = pipe(prompt=prompt, negative_prompt="distorted face, extra eyes, washed out skin, inconsistent lighting", image=source.resize(size), mask_image=selected.resize(size), width=512,height=512, num_inference_steps=30, generator=torch.Generator("cpu").manual_seed(int(seed))).images[0]
    result = result.resize(source.size,Image.Resampling.LANCZOS)
    alpha = ImageChops.multiply(selected,selected.filter(ImageFilter.GaussianBlur(3)))
    output = original.copy()
    output.paste(result,(crop[0],crop[1]),alpha)
    return original,output,"Generated with "+MODEL+". Unselected pixels preserved; missing facial identity is hypothetical."

with gr.Blocks(title="ReImage AI — neural reconstruction") as app:
    gr.Markdown("# ReImage AI — pretrained generative reconstruction\nPaint missing regions. Generated facial features are estimates, not verified identity.")
    editor=gr.ImageEditor(type="pil",image_mode="RGBA",label="Upload and mark missing area",height=600)
    prompt=gr.Textbox(value="Restore missing details naturally, matching surrounding photograph, lighting, complexion and texture",label="Reconstruction instructions")
    seed=gr.Number(value=42,precision=0,label="Candidate seed")
    button=gr.Button("Generate reconstruction",variant="primary")
    with gr.Row():
        before=gr.Image(label="Original",scale=1)
        after=gr.Image(label="Generated reconstruction",scale=2)
    status=gr.Textbox(interactive=False)
    button.click(reconstruct,[editor,prompt,seed],[before,after,status])
if __name__=="__main__":
    app.launch()
