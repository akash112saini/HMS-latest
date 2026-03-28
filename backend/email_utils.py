import logging
import smtplib
from email.message import EmailMessage

logger = logging.getLogger(__name__)

# User's existing credentials from students.py
SENDER_EMAIL = "akash109saini@gmail.com"
APP_PASSWORD = "ijra owin nuew snjb"

def get_welcome_email_html(student_name, email, password):
    """
    Generates a premium HTML email template for new student registration.
    """
    return f"""
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Welcome to HMS</title>
    <style>
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
        
        body {{
            margin: 0;
            padding: 0;
            font-family: 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
            background-color: #f8fafc;
            color: #1e293b;
        }}
        
        .container {{
            max-width: 600px;
            margin: 40px auto;
            background: #ffffff;
            border-radius: 16px;
            overflow: hidden;
            box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
        }}
        
        .header {{
            background: linear-gradient(135deg, #2563eb 0%, #3b82f6 100%);
            padding: 40px 20px;
            text-align: center;
            color: white;
        }}
        
        .header h1 {{
            margin: 0;
            font-size: 28px;
            font-weight: 700;
            letter-spacing: -0.025em;
        }}
        
        .content {{
            padding: 40px;
            line-height: 1.6;
        }}
        
        .greeting {{
            font-size: 20px;
            font-weight: 600;
            margin-bottom: 16px;
            color: #0f172a;
        }}
        
        .credentials-box {{
            background-color: #f1f5f9;
            border-radius: 12px;
            padding: 24px;
            margin: 24px 0;
            border: 1px solid #e2e8f0;
        }}
        
        .credential-item {{
            margin-bottom: 12px;
        }}
        
        .credential-label {{
            font-size: 12px;
            text-transform: uppercase;
            letter-spacing: 0.05em;
            color: #64748b;
            font-weight: 600;
        }}
        
        .credential-value {{
            font-size: 16px;
            color: #334155;
            font-family: 'Courier New', Courier, monospace;
            font-weight: 600;
        }}
        
        .cta-button {{
            display: inline-block;
            background-color: #2563eb;
            color: #ffffff !important;
            padding: 16px 32px;
            border-radius: 8px;
            text-decoration: none;
            font-weight: 600;
            margin-top: 24px;
            transition: background-color 0.2s;
        }}
        
        .footer {{
            padding: 30px;
            text-align: center;
            background-color: #f8fafc;
            border-top: 1px solid #e2e8f0;
            font-size: 13px;
            color: #94a3b8;
        }}
        
        .important-note {{
            font-size: 14px;
            color: #64748b;
            margin-top: 24px;
            padding-top: 24px;
            border-top: 1px solid #f1f5f9;
        }}
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>Sai Residency Hostel</h1>
        </div>
        <div class="content">
            <div class="greeting">Welcome, {student_name}!</div>
            <p>Your registration for the hostel has been successfully completed. You can now access your student portal to track payments, attendance, and more.</p>
            
            <div class="credentials-box">
                <div class="credential-item">
                    <div class="credential-label">Portal URL</div>
                    <div class="credential-value">http://localhost:3000</div>
                </div>
                <div class="credential-item">
                    <div class="credential-label">Login Email</div>
                    <div class="credential-value">{email}</div>
                </div>
                <div class="credential-item">
                    <div class="credential-label">Temporary Password</div>
                    <div class="credential-value">{password}</div>
                </div>
            </div>
            
            <a href="http://localhost:3000/login" class="cta-button">Go to Login</a>
            
            <div class="important-note">
                <strong>Important:</strong> For security reasons, please change your password immediately after your first login.
            </div>
        </div>
        <div class="footer">
            <strong>Sai Residency Hostel</strong><br>
            Samrath Ashok Nagar, Moradabad<br>
            &copy; 2026 Sai Residency Hostel. All rights reserved.<br>
            If you did not expect this email, please ignore it.
        </div>
    </div>
</body>
</html>
"""

async def send_welcome_email(recipient_email, recipient_name, password):
    """
    Sends a welcome email to the newly registered student using Gmail SMTP.
    """
    msg = EmailMessage()
    msg['Subject'] = "Welcome to Hostel Management System"
    msg['From'] = SENDER_EMAIL
    msg['To'] = recipient_email
    
    # Set the plain text version first
    plain_text = f"Welcome {recipient_name}! Your login: {recipient_email}, Password: {password}"
    msg.set_content(plain_text)

    # Add the HTML alternative
    html_content = get_welcome_email_html(recipient_name, recipient_email, password)
    msg.add_alternative(html_content, subtype='html')
    
    try:
        # Using a context manager to ensure connection is closed
        with smtplib.SMTP_SSL('smtp.gmail.com', 465) as smtp:
            smtp.login(SENDER_EMAIL, APP_PASSWORD)
            smtp.send_message(msg)
        logger.info(f"Welcome email sent successfully to {recipient_email}")
        return True
    except Exception as e:
        logger.error(f"Failed to send welcome email to {recipient_email}: {str(e)}")
        return False
