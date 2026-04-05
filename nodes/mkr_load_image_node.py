from __future__ import annotations

import hashlib
import os

import numpy as np
import torch
from PIL import Image, ImageOps, ImageSequence

import comfy.model_management
import folder_paths
import node_helpers


class MKRLoadImageNode:
    CATEGORY = "MKRShift"
    RETURN_TYPES = ("IMAGE", "MASK")
    RETURN_NAMES = ("image", "mask")
    FUNCTION = "load_image"
    SEARCH_ALIASES = (
        "MKR Load Image",
        "MKR Image Loader",
        "MKR Upload Image",
    )

    @classmethod
    def INPUT_TYPES(cls):
        input_dir = folder_paths.get_input_directory()
        files = [
            filename
            for filename in os.listdir(input_dir)
            if os.path.isfile(os.path.join(input_dir, filename))
        ]
        files = folder_paths.filter_files_content_types(files, ["image"])
        return {
            "required": {
                "image": (sorted(files), {"image_upload": True}),
            }
        }

    def load_image(self, image):
        image_path = folder_paths.get_annotated_filepath(image)
        img = node_helpers.pillow(Image.open, image_path)

        output_images = []
        output_masks = []
        width = None
        height = None
        dtype = comfy.model_management.intermediate_dtype()

        for frame in ImageSequence.Iterator(img):
            frame = node_helpers.pillow(ImageOps.exif_transpose, frame)

            if frame.mode == "I":
                frame = frame.point(lambda value: value * (1 / 255))

            rgb_image = frame.convert("RGB")

            if len(output_images) == 0:
                width = rgb_image.size[0]
                height = rgb_image.size[1]

            if rgb_image.size[0] != width or rgb_image.size[1] != height:
                continue

            image_array = np.array(rgb_image).astype(np.float32) / 255.0
            tensor_image = torch.from_numpy(image_array)[None,]

            if "A" in frame.getbands():
                mask_array = np.array(frame.getchannel("A")).astype(np.float32) / 255.0
                tensor_mask = 1.0 - torch.from_numpy(mask_array)
            elif frame.mode == "P" and "transparency" in frame.info:
                mask_array = (
                    np.array(frame.convert("RGBA").getchannel("A")).astype(np.float32)
                    / 255.0
                )
                tensor_mask = 1.0 - torch.from_numpy(mask_array)
            else:
                tensor_mask = torch.zeros((64, 64), dtype=torch.float32, device="cpu")

            output_images.append(tensor_image.to(dtype=dtype))
            output_masks.append(tensor_mask.unsqueeze(0).to(dtype=dtype))

            if img.format == "MPO":
                break

        if len(output_images) > 1:
            output_image = torch.cat(output_images, dim=0)
            output_mask = torch.cat(output_masks, dim=0)
        else:
            output_image = output_images[0]
            output_mask = output_masks[0]

        return (output_image, output_mask)

    @classmethod
    def IS_CHANGED(cls, image):
        image_path = folder_paths.get_annotated_filepath(image)
        checksum = hashlib.sha256()
        with open(image_path, "rb") as handle:
            checksum.update(handle.read())
        return checksum.digest().hex()

    @classmethod
    def VALIDATE_INPUTS(cls, image):
        if not folder_paths.exists_annotated_filepath(image):
            return f"Invalid image file: {image}"

        return True
