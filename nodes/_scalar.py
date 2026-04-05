def clamp_unit(value):
    return max(0.0, min(1.0, float(value)))


def float_input(default, *, min=0.0, max=1.0, step=0.01):
    return (
        "FLOAT",
        {"default": default, "min": min, "max": max, "step": step},
    )


def resolve_scalar(value, linked_value=None):
    source = linked_value if linked_value is not None else value
    return clamp_unit(source)
