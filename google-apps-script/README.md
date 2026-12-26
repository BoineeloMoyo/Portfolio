# Contact form via Google Apps Script

The contact form on the home page can send messages through a free Google Apps
Script web app, which emails them to **boimoyo@gmail.com** from your own Google
account. Until you set it up (or if it is ever unreachable), the form keeps
using Web3Forms, which also delivers to boimoyo@gmail.com.

## Set it up (about 5 minutes)

1. Sign in to Google as **boimoyo@gmail.com** and open <https://script.google.com>.
2. Click **New project**, delete the sample code and paste in everything from
   `contact-form.gs`. Name the project, for example "Portfolio contact form".
3. Click **Deploy → New deployment**. Under "Select type" choose **Web app**.
   - Execute as: **Me (boimoyo@gmail.com)**
   - Who has access: **Anyone**
4. Click **Deploy**, then **Authorize access** and allow the script to send
   email as you. Google shows an "unverified app" warning because it is your
   own script: choose **Advanced → Go to Portfolio contact form**.
5. Copy the **Web app URL** (it ends in `/exec`).
6. In `index.html`, paste it into the form's `data-endpoint` attribute:

   ```html
   <form class="form" id="contact-form" ... data-endpoint="https://script.google.com/macros/s/XXXX/exec">
   ```

7. Send yourself a test message from the site.

## Updating the script later

After editing the code, use **Deploy → Manage deployments → Edit → Version:
New version**. That keeps the same URL, so the website needs no change.

## Limits

A free Gmail account can send about 100 emails a day through Apps Script,
which is plenty for a portfolio. The script ignores bots that fill the hidden
honeypot field and accepts one message per sender address per minute.
