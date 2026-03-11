export const testTemplate = () => {
  return `testing`;
};

export const forgetTemplate = (link) => {
  return `
    <!DOCTYPE html>
    <html>
      <body style="margin:0;padding:0;">
        <table role="presentation" cellspacing="0" cellpadding="0">
          <tr>
            <td
              align="center"
              bgcolor="#1a73e8"
              style="border-radius:4px;"
            >
              <a
                href="${link}"
                target="_blank"
                style="
                  display:inline-block;
                  padding:12px 24px;
                  font-size:16px;
                  color:#ffffff;
                  text-decoration:none;
                  font-family:Arial, sans-serif;
                  border-radius:4px;
                "
              >
                Reset Password
              </a>
            </td>
          </tr>
        </table>
      </body>
    </html>
  `;
};

