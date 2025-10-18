const crypto = require("crypto");

const usedOTPs = new Set();

function generateOTP() {
    let otp;
    do {
        otp = crypto.randomInt(100000, 999999).toString();
    } while (usedOTPs.has(otp));
    usedOTPs.add(otp);
    return otp;
}
module.exports = generateOTP