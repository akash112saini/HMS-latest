import pexpect
import sys

def run_ssh_command(cmd, password):
    print(f"Running: {cmd}")
    child = pexpect.spawn(cmd, timeout=300)
    child.logfile = sys.stdout.buffer # For debugging
    
    while True:
        # Added 'passphrase' to the list of expected prompts
        i = child.expect(['[Pp]assword:', '[Pp]assphrase', 'Are you sure you want to continue connecting', 'Permission denied', pexpect.EOF, pexpect.TIMEOUT])
        
        if i == 0 or i == 1:
            child.sendline(password)
        elif i == 2:
            child.sendline('yes')
        elif i == 3:
            print("Error: Permission denied. Check password/passphrase.")
            return False
        elif i == 4:
            print("Process finished (EOF)")
            break
        elif i == 5:
            print("Error: Timeout exceeded.")
            return False
            
    print("Command output:")
    print(child.before.decode())
    return True

# Configuration
HOST = "test.dmrhospitals.com"
PASS = "1Akash@@"
KEY_PATH = "/Users/akash/.ssh/hms_deploy_key"
SRC_ZIP = "/Applications/XAMPP/xamppfiles/htdocs/Hostel management copy/HMS-latest/deploy_hms.zip"
DEST_PATH = "public_html/test/"

# Standard options for key-based auth with Port 2222
SSH_OPTS = f"-i {KEY_PATH} -o PreferredAuthentications=publickey -o PasswordAuthentication=no"
PORT = "2222"

def attempt_deploy(user):
    print(f"\n--- Attemping deployment with user: {user} ---")
    
    # 1. SCP the file
    print("Uploading zip file...")
    # SCP uses uppercase -P for port
    scp_cmd = f"scp -P {PORT} {SSH_OPTS} '{SRC_ZIP}' {user}@{HOST}:'{DEST_PATH}'"
    if not run_ssh_command(scp_cmd, PASS):
        return False

    # 2. SSH to unzip and setup
    print("Unzipping and setting up environment...")
    # SSH uses lowercase -p for port
    ssh_cmd = f"ssh -p {PORT} {SSH_OPTS} {user}@{HOST} \"cd {DEST_PATH} && unzip -o deploy_hms.zip && cd backend && python3 -m venv venv && source venv/bin/activate && pip install -r requirements.txt\""
    return run_ssh_command(ssh_cmd, PASS)

# Try all potential usernames
for user in ["hostel_test", "dmrhospi", "hostel"]:
    if attempt_deploy(user):
        print(f"SUCCESS with user {user}!")
        break
    else:
        print(f"FAILED with user {user}.")

print("Deployment sequence finished.")
