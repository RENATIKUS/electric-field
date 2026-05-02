const canvas = document.querySelector('#canvas');
// let canvas = document.querySelector('#canvas');
const ctx = canvas.getContext('2d');

// window.addEventListener('resize', changing);

// function changing(){
//     canvas = document.querySelector('#canvas');
//     console.log(canvas.width, canvas.height);
// }

const radioButtons = document.getElementsByName('cases');
console.log(radioButtons);
radioButtons.forEach(radio => radio.addEventListener('input', changeCase));

function changeCase(){
    if (this.checked) {
        charges = [];
        setCharges(this.value);
        reset();
        
    }
}

function printInfo(){
    console.log(charges.length);
    console.log(particles.length);
}

const chargeInput = document.querySelector('#charge-input');
const linesInput = document.querySelector('#lines-input');

const v = document.querySelector('#js-test');

chargeInput.addEventListener('input', changeCharge);
linesInput.addEventListener('input', changeLines);

let numberOfLines = linesInput.value;
let chargeValue = chargeInput.value;


function changeCharge(){
    chargeValue = event.target.value;
    v.textContent = event.target.value;
}

function changeLines(){
    const value = event.target.value;
    
    numberOfLines = value;
    reset();
    //setParticles(500);
    setParticles2(value);
}

const width = canvas.width;
const height = canvas.height;

// let caseInput = document.querySelectorAll('input[name="cases"]');
// caseInput.forEach(c => addEventListener('input', changeCase));

// function changeCase(e){
//     let c = e.value;
//     console.log(c);
// }

// canvas.width = 900;
// canvas.height = 900;
// let width = canvas.width;
// let height = canvas.height;
// window.addEventListener('resize', () => {
//     canvas = document.querySelector('#canvas');
//     width = canvas.width;
//     height = canvas.height;
// });

window.addEventListener('resize', () => {
    let testCanvas = document.querySelector('#canvas');
    let rect = testCanvas.getBoundingClientRect();
    console.log(rect);
    console.log('test width =', rect.width, 'test height =', rect.height);
});

canvas.addEventListener('mousedown', (event) => {
    const rect = canvas.getBoundingClientRect();
    const x = event.offsetX * canvas.width / rect.width;
    const y = event.offsetY * canvas.height / rect.height;
    const q = (event.button == 0) ? 10 : -10;

    const charge = new Charge(x, y, chargeValue);
    charges.push(charge);
    reset();
    console.log('width =', canvas.width, 'height =', canvas.height);
    console.log('x =', x, 'y =', y);
    console.log('pageX =', event.pageX, 'pageY =', event.pageY);
});

class Charge{
    constructor(x, y, q){
        this.x = x;
        this.y = y;
        this.q = q;
        this.color = (this.q > 0) ? 'red' : 'blue';
    }

    draw(){
        const k = 2;
        ctx.beginPath();
        
        ctx.arc(this.x, this.y, k*Math.abs(this.q), 0, Math.PI*2, false);
        ctx.fillStyle = this.color; //'white';
        //ctx.stroke();
        ctx.fill();
    }
}

class Particle{
    constructor(x, y, radius, color='black', lifetime=10){
        this.x = x;
        this.y = y;
        this.initialPosition = {x: x, y: y};
        this.radius = radius;
        this.velocity = {x: 2, y: 0};
        this.color = {r: 0, g: 0, b: 0};
        this.vRGB = {vr: -1, vg: 1, vb: 3};
        this.k = 1000; // Electric constant
        this.lifetime = lifetime;
        this.time = 0;
    }

    draw(){
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI*2, false);
        //this.updateColor();
        ctx.fillStyle = `rgb(${this.color.r}, ${this.color.g}, ${this.color.b})`;
        ctx.fill();
    }

    move(){
        this.updateVelocity();
        this.updatePosition();
    }

    updatePosition(){
        this.x += this.velocity.x;
        this.y += this.velocity.y;
    }

    updateVelocity(){
        this.velocity.x = 0;
        this.velocity.y = 0;

        for(const charge of charges){
            const dx = this.x - charge.x;
            const dy = this.y - charge.y;
            const distance = Math.sqrt(dx**2 + dy**2);

            // Force field
            this.velocity.x += this.k * charge.q * dx / distance**3;
            this.velocity.y += this.k * charge.q * dy / distance**3;

            // Equipotential lines
            // this.velocity.x += -this.k * charge.q * dy / distance**3;
            // this.velocity.y += this.k * charge.q * dx/ distance**3;
        }

        // Normalization of velocity vector
        const v = Math.sqrt(this.velocity.x**2 + this.velocity.y**2);
        this.velocity.x /= v;
        this.velocity.y /= v;
    }

    updateColor(){
        //let vr = 1;
        //let vg = 2;
        //let vb = 3;

        if (this.color.r > 255) this.vRGB.vr = -this.vRGB.vr;
        if (this.color.g > 255) this.vRGB.vg = -this.vRGB.vg;
        //if (this.color.b > 255) vb = -vb;

        this.color.r += this.vRGB.vr;
        this.color.g += this.vRGB.vg;
        this.color.b = 255 - this.color.r - this.color.g;
    }

    updateLifetime(){
        this.time += 0.1;
    }
}

function setCharges(n){
    const newX = width / 2;
    const newY = height / 2;
    const r = 200;
    const phi = 2 * Math.PI / n;

    for(let i = 0; i < n; i++){
        const charge = new Charge(newX + r*Math.cos(i*phi), newY + r*Math.sin(i*phi), 10 * (-1)**(i));
        charges.push(charge);
    }
}

function setParticles(n){
    for(let i = 0; i < n; i++){
        const x = Math.random() * width;
        const y = Math.random() * height;
        const r = 5;
        const lifetime = Math.random() * 10;

        const particle = new Particle(x, y, r, lifetime);
        particles.push(particle);
    }
}

function setParticles2(n){
    for(const charge of charges){
        if (charge.q > 0){
            const phi = 2 * Math.PI / n;
            for(let i = 0; i < n; i++){
                const angle = i * phi;
                const radius = charge.q;

                const x = charge.x + radius*Math.cos(angle);
                const y = charge.y + radius*Math.sin(angle);

                const particle = new Particle(x, y, 1);
                particles.push(particle);
            }
        }
    }
}

function reset(){
    ctx.clearRect(0, 0, width, height);
    particles = [];
    //setParticles(500);
    setParticles2(numberOfLines);

    printInfo();
}

let charges = [];
setCharges(4);

let particles = [];
//setParticles(500);
setParticles2(20);

function animate() {

    //console.log(canvas.width, canvas.height);
    
    // ctx.fillStyle = 'rgba(255, 255, 255, 0.07)';
    // ctx.fillRect(0, 0, width, height);
    // ctx.clearRect(0, 0, width, height);

    for(const charge of charges){
        charge.draw();
    }

    for(const particle of particles){
        particle.draw();
        particle.move();
    }

    requestAnimationFrame(animate);
}

animate();