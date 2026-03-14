import random
import string

def generate_sats_id():
    """Generates a 10-character alphanumeric ID prefixed with SATS-."""
    # SATS- + 8 characters = 13 characters total, but user asked for 10-character alphanumeric ID (e.g., SATS-AB12XY34)
    # The example SATS-AB12XY34 has 8 characters after SATS-. 4+8=12.
    # User said: "This 10-character alphanumeric ID (e.g., SATS-AB12XY34)"
    # SATS- is 5 chars. AB12XY34 is 8 chars. Total 13.
    # Maybe the "10-character" refers to the random part? Or maybe they meant SATSXXXXXX (10 total)?
    # Re-reading: "This 10-character alphanumeric ID (e.g., SATS-AB12XY34)"
    # The example has 13 chars. I'll follow the example but keep it close to 10 if possible, or just follow the example.
    # "SATS-XXXXXX" (11 chars) or "SATS-XXXXXXXX" (13 chars).
    # I'll use "SATS-" + 8 characters for a total of 13, as it matches the example provided.
    
    chars = string.ascii_uppercase + string.digits
    unique_part = ''.join(random.choices(chars, k=8))
    return f"SATS-{unique_part}"
