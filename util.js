
export function isEmailValid(email) {
        
    // Huge validation regex
    const emailRegex = 
    /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;


    if (!email || email.length > 254) return false;
    if (!emailRegex.test(email)) return false;

    const parts = email.split('@');
    const domainParts = parts[1].split('.');

    if (parts[0].length > 64) return false;
    if (domainParts.some(part => part.length > 63)) return false;

    return true;
}

// reCAPTCHA
export async function verifyRecaptcha(token) {

    const recaptchaSecret = process.env.RECAPTCHA_SECRET_KEY;
    const recaptchaUrl = `https://www.google.com/recaptcha/api/siteverify?secret=${recaptchaSecret}&response=${token}`;
    const response = await fetch(recaptchaUrl, { method: 'POST' });
    const result = await response.json();
    
    return result.success;
}