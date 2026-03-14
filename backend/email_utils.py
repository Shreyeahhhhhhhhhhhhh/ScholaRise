import os
from dotenv import load_dotenv
from fastapi_mail import ConnectionConfig, FastMail, MessageSchema, MessageType
from pydantic import EmailStr

load_dotenv()

class EmailConfig:
    SMTP_USERNAME = os.getenv("SMTP_USERNAME", "placeholder@example.com")
    SMTP_PASSWORD = os.getenv("SMTP_PASSWORD", "password_here")
    SMTP_FROM = os.getenv("SMTP_FROM", "placeholder@example.com")
    SMTP_PORT = int(os.getenv("SMTP_PORT", 587))
    SMTP_SERVER = os.getenv("SMTP_SERVER", "smtp.gmail.com")
    SMTP_STARTTLS = os.getenv("SMTP_STARTTLS", "True").lower() == "true"
    SMTP_SSL_TLS = os.getenv("SMTP_SSL_TLS", "False").lower() == "true"

conf = ConnectionConfig(
    MAIL_USERNAME=EmailConfig.SMTP_USERNAME,
    MAIL_PASSWORD=EmailConfig.SMTP_PASSWORD,
    MAIL_FROM=EmailConfig.SMTP_FROM,
    MAIL_PORT=EmailConfig.SMTP_PORT,
    MAIL_SERVER=EmailConfig.SMTP_SERVER,
    MAIL_STARTTLS=EmailConfig.SMTP_STARTTLS,
    MAIL_SSL_TLS=EmailConfig.SMTP_SSL_TLS,
    USE_CREDENTIALS=True,
    VALIDATE_CERTS=True
)

async def send_email_async(subject: str, recipient: str, body: str):
    """Sends an email asynchronously using fastapi-mail."""
    # Check if credentials are placeholders
    if "placeholder" in EmailConfig.SMTP_USERNAME or "your_email" in EmailConfig.SMTP_USERNAME:
        print(f"Skipping email to {recipient} - SMTP credentials not configured.")
        return

    message = MessageSchema(
        subject=subject,
        recipients=[recipient],
        body=body,
        subtype=MessageType.html
    )
    
    fm = FastMail(conf)
    try:
        await fm.send_message(message)
        print(f"Email sent successfully to {recipient}")
    except Exception as e:
        print(f"Failed to send email to {recipient}: {str(e)}")
