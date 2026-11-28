const express = require('express');
const path = require('path');
const { validate } = require('deep-email-validator');

const app = express();
const PORT = process.env.PORT || 3000;

// Open public/ to public access
// so <domain>/<file> is valid
// if <file> exists in public/
app.use(express.static(path.join(__dirname, 'public')));

// JSON to JS object
app.use(express.json());

// Huge validation regex
const emailRegex = 
/^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;

// reCAPTCHA
async function verifyRecaptcha(token) {

    const recaptchaSecret = process.env.RECAPTCHA_SECRET_KEY;
    const recaptchaUrl = `https://www.google.com/recaptcha/api/siteverify?secret=${recaptchaSecret}&response=${token}`;
    const response = await fetch(recaptchaUrl, { method: 'POST' });
    const result = await response.json();
    
    return result.success;
}



function isEmailValid(email) {
    if (!email || email.length > 254) {
        return false;
    }

    if (!emailRegex.test(email)) {
        return false;
    }

    const parts = email.split('@');

    if (parts[0].length > 64) {
        return false;
    }

    const domainParts = parts[1].split('.');

    if (domainParts.some(part => part.length > 63)) {
        return false;
    }

    return true;
}


// Página inicial
app.get('/', (req, res) => {
    res.sendFile(
        path.join(__dirname, 'public', 'contactform.html')
    );
});

// Email
app.post('/send-email', async (req, res) => {

    const {
        name,
        email,
        subject,
        message,
        'g-recaptcha-response': recaptchaToken
    } = req.body;

    if (!name || !email || !subject || !message || !recaptchaToken) {
        return res.status(400).json({
            status: 'error',
            message: 'Campos obrigatórios faltando!'
        });
    }

    const isRecaptchaValid = await verifyRecaptcha(recaptchaToken);

    if (!isRecaptchaValid) {
        return res.status(400).json({
            status: 'error',
            message: 'Verificação do reCAPTCHA falhou. Por favor, tente novamente.'
        });
    }

    const validationResult = await validate(email);

    if (!validationResult.valid) {
        return res.status(400).json({
            status: 'error',
            message: 'Email não é válido. Por favor, tente novamente!',
            reason: validationResult.reason
        });
    }

    res.status(200).json({
        status: 'success',
        message: 'Email enviado com sucesso'
    });
});

app.listen(PORT, () => {
    console.log(`Servidor funcionando na porta ${PORT}`);
});
