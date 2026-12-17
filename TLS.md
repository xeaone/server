## Bash create cert and key

```sh
openssl req -x509 -newkey rsa:2048 -nodes -sha256 -days 365 \
  -keyout key.pem \
  -out cert.pem \
  -subj "//CN=localhost" \
  -addext "subjectAltName = DNS:localhost,IP:127.0.0.1"
```

## Windows add/remove cert from OS

```powershell

# Add
Import-Certificate -FilePath .\cert.pem -CertStoreLocation Cert:\CurrentUser\Root

# Remove
Get-ChildItem -Path Cert:\LocalMachine\Root | Where-Object { $_.Subject -like "*localhost*" } | Format-List Subject, Thumbprint

```
