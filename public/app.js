const contactForm = document.querySelector('.contact-form');
const name =        document.getElementById('name');
const email =       document.getElementById('email');
const subject =     document.getElementById('subject');
const message =     document.getElementById('message');

contactForm.addEventListener('submit', async(e) => {

    e.preventDefault();

    const recaptchaToken = grecaptcha.getResponse();

    if (!recaptchaToken) {
        alert('Por favor, complete o reCAPTCHA');
        return; 
    }

    const formData = {
        name: name.value,
        email: email.value,
        subject: subject.value,
        message: message.value,
        'g-recaptcha-response': recaptchaToken
    };

    try {
        const req = await fetch('/send-email', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(formData)
        });

        const res = await req.json;

        if(!req.ok) {
            alert(`Falha ao enviar mensagem: ${res.message}`);
            return;
        }

        if(req.status === 'success'){
            alert('Email enviado');

            name.value = '';
            email.value = '';
            subject.value = '';
            message.value = '';
        }
        else {
            alert('Falha na operação: ' + req.message);
        }
    }
    catch(error){
        console.error('Erro:', error);
        alert('Erro de rede ou servidor indisponível');
    }
});