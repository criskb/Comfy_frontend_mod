from ._image_fx import PRESET_OPTIONS, apply_mkr_realtime_image_fx
from ._scalar import float_input


class MKRRealtimeImageFXNode:
    CATEGORY = "MKRShift"
    RETURN_TYPES = ("IMAGE",)
    RETURN_NAMES = ("image_out",)
    FUNCTION = "run"
    SEARCH_ALIASES = (
        "MKR Realtime Image FX",
        "MKR Image Effects",
        "Realtime Filter Stack",
    )

    @classmethod
    def INPUT_TYPES(cls):
        return {
            "required": {
                "image": ("IMAGE",),
                "preset": (list(PRESET_OPTIONS), {"default": "cinema"}),
                "mix": float_input(0.72),
                "exposure": float_input(0.5),
                "contrast": float_input(0.5),
                "saturation": float_input(0.5),
                "warmth": float_input(0.5),
                "softness": float_input(0.0),
                "vignette": float_input(0.0),
            },
            "hidden": {
                "unique_id": "UNIQUE_ID",
            },
        }

    def run(
        self,
        image,
        preset,
        mix,
        exposure,
        contrast,
        saturation,
        warmth,
        softness,
        vignette,
        unique_id=None,
    ):
        _ = unique_id
        filtered = apply_mkr_realtime_image_fx(
            image=image,
            preset=preset,
            mix=mix,
            exposure=exposure,
            contrast=contrast,
            saturation=saturation,
            warmth=warmth,
            softness=softness,
            vignette=vignette,
        )
        return (filtered,)
