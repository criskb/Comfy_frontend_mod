class MKRImagePreviewNode:
    CATEGORY = "MKRShift"
    RETURN_TYPES = ()
    FUNCTION = "run"
    SEARCH_ALIASES = ("MKR Image Preview", "Image Monitor", "MKR Preview")

    @classmethod
    def INPUT_TYPES(cls):
        return {
            "required": {
                "image": ("IMAGE",),
            },
            "hidden": {
                "unique_id": "UNIQUE_ID",
            },
        }

    def run(self, image, unique_id=None):
        _ = (image, unique_id)
        return ()
