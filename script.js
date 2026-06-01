// URL absoluta para evitar el error de esquema en el servidor de Python
const URL = "http://localhost:8000/modelo/";
let recognizer, labelContainer, maxPredictions;

async function init() {
    const checkpointURL = URL + "model.json"; 
    const metadataURL = URL + "metadata.json"; 

    // Inicializa el reconocedor de AUDIO
    recognizer = speechCommands.create(
        "BROWSER_FFT", 
        undefined, 
        checkpointURL,
        metadataURL
    );

    // Carga el modelo de audio de forma segura
    await recognizer.ensureModelLoaded();
    
    const classLabels = recognizer.wordLabels(); // Trae: ["Ruido de fondo", "Perro", "Gato", "Oveja", "Vaca", "Pollito"]
    maxPredictions = classLabels.length;

    // CONTENEDORES DE LOS LABELS
    labelContainer = document.getElementById("label-container");
    labelContainer.innerHTML = ""; // Limpia el contenedor antes de iniciar

    for (let i = 0; i < maxPredictions; i++) {
        labelContainer.appendChild(document.createElement("div"));
    }

    // Escucha continua del micrófono
    recognizer.listen(result => {
        // Renderiza los porcentajes en tiempo real de tus animales
        for (let i = 0; i < maxPredictions; i++) {
            const porcentaje = (result.scores[i] * 100).toFixed(0); // Convierte a entero (Ej: 85%)
            const classPrediction = classLabels[i] + ": " + porcentaje + "%";
            labelContainer.childNodes[i].innerHTML = classPrediction;
        }
    }, {
        includeSpectrogram: true, 
        probabilityThreshold: 0.75, 
        invokeCallbackOnNoiseAndUnknown: true,
        overlapFactor: 0.50 
    });
}