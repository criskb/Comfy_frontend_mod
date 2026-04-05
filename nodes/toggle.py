class MKRShiftToggle:
    @classmethod
    def INPUT_TYPES(cls):
        return {
            "required": {
                # Hidden from our visual language later, but still usable as state
                "enabled": ("BOOLEAN", {"default": False}),
            }
        }

    RETURN_TYPES = ("BOOLEAN", "INT")
    RETURN_NAMES = ("enabled", "enabled_int")
    FUNCTION = "execute"
    CATEGORY = "MKRShift"

    def execute(self, enabled):
        return (bool(enabled), 1 if enabled else 0)