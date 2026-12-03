import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import validate from 'deep-email-validator';
import { isEmailValid, verifyRecaptcha } from './util.js';
import { MailtrapClient } from 'mailtrap';

const app = express();
const PORT = process.env.PORT || 3000;  // Port declared at .env OR :3000

// Open public/ to public access
// so <domain>/<file> is valid
// if <file> exists in public/
app.use(express.static(path.join(import.meta.dirname, 'public')));

// JSON to JS object
app.use(express.json());

// Página inicial
app.get('/', (req, res) => {
    res.sendFile(
        path.join(import.meta.dirname, 'public', 'contactform.html')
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

    console.log(process.env.MAILTRAP_TOKEN);
    const client = new MailtrapClient({ token: process.env.MAILTRAP_TOKEN });
    const sender = { name: "NodeJS App", email: process.env.EMAIL_FROM };

    try {
        const response = await client.send({
            from: sender,
            to: [{ email: process.env.EMAIL_TO }],
            subject: subject,
            text: `From: ${name}\nEmail: ${email}\n\n${message}`,
        });

        console.log('Email enviado: ', response.message_ids);
    
        res.status(200).json({
            status: 'success',
            message: 'Email enviado com sucesso'
        });
    }
    catch (error) {
        console.log('Erro:', error);
        res.status(500).json({
            status: 'error',
            message: 'Falha ao enviar email devido a erro no servidor.' 
        });
    }
});

app.listen(PORT, () => {
    console.log(`Servidor funcionando na porta ${PORT}`);
});
