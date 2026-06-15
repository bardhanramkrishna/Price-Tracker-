const priceDropEmail = ({ userName, productName, image, currentPrice, targetPrice, productUrl, dashboardUrl }) => {
  return `
  <div style="font-family: Arial, sans-serif; background-color: #0f172a; padding: 32px; color: #e2e8f0;">
    <div style="max-width: 480px; margin: 0 auto; background-color: #1e293b; border-radius: 16px; overflow: hidden; border: 1px solid #334155;">
      
      <div style="background: linear-gradient(135deg, #6366f1, #8b5cf6); padding: 24px; text-align: center;">
        <h1 style="margin: 0; color: #ffffff; font-size: 20px;">🎉 Price Drop Alert!</h1>
      </div>

      <div style="padding: 24px;">
        <p style="margin: 0 0 16px;">Hi ${userName},</p>
        <p style="margin: 0 0 20px;">
          Good news! A product you're tracking just hit your target price.
        </p>

        ${
          image
            ? `<div style="text-align: center; margin-bottom: 16px;">
                <img src="${image}" alt="${productName}" style="max-height: 160px; border-radius: 8px; background: #ffffff; padding: 8px;" />
               </div>`
            : ""
        }

        <h2 style="font-size: 16px; margin: 0 0 12px; color: #ffffff;">${productName}</h2>

        <table style="width: 100%; margin-bottom: 20px;">
          <tr>
            <td style="padding: 8px 0; color: #94a3b8;">Current Price</td>
            <td style="padding: 8px 0; text-align: right; font-weight: bold; color: #4ade80; font-size: 18px;">₹${currentPrice}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; color: #94a3b8;">Your Target</td>
            <td style="padding: 8px 0; text-align: right; color: #818cf8;">₹${targetPrice}</td>
          </tr>
        </table>

        <a href="${productUrl}" target="_blank" style="display: block; text-align: center; background-color: #6366f1; color: #ffffff; text-decoration: none; padding: 12px; border-radius: 8px; font-weight: bold; margin-bottom: 12px;">
          View Product
        </a>

        <a href="${dashboardUrl}" target="_blank" style="display: block; text-align: center; background-color: transparent; border: 1px solid #475569; color: #cbd5e1; text-decoration: none; padding: 12px; border-radius: 8px; font-weight: bold;">
          Open Dashboard
        </a>

        <p style="margin: 20px 0 0; font-size: 12px; color: #64748b;">
          You're receiving this because you're tracking this product on Price Tracker. You can stop tracking it anytime from your dashboard.
        </p>
      </div>
    </div>
  </div>
  `;
};

module.exports = { priceDropEmail };