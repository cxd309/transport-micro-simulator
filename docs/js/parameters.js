const DEFAULT_SIM_PARAMS = {
    simID: "all-stop",
    runTime: 1000,
    timeStep: 1,
    oc: "all-stop",
    n_stn: 20,
    s_is: 500,
    s_stn: 30,
    n_svc: 20,
    vehName: "bus",
    a_acc: 1,
    a_dcc: 1,
    v_max: 80,
    t_dwell: 60,
};
const FORM_ID = "simParameterForm";
window.addEventListener("load", (event) => {
    const form = document.getElementById(FORM_ID);
    if (form) {
        form.addEventListener("submit", buildSimParams);
        setParams(DEFAULT_SIM_PARAMS);
    }
});
function buildSimParams(event) {
    event.preventDefault();
    const formParams = getParams();
    const simParams = translateFormToSim(formParams);
    serveSimParams(simParams);
}
function serveSimParams(simParams) {
    const filename = simParams.simID + "-parameters.json";
    const jsonString = JSON.stringify(simParams, null, 2);
    const blob = new Blob([jsonString], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename.endsWith(".json") ? filename : `${filename}.json`;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }, 0);
}
function zeroPad(num, size = 3) {
    return num.toString().padStart(size, "0");
}
function translateFormToSim(formParams) {
    const graphData = {
        nodes: [],
        edges: [],
    };
    const baseRoute = [];
    for (let i = 0; i < formParams.n_stn; i++) {
        const stnID = `STN.${zeroPad(i + 1)}`;
        const trkID = `TRK.${zeroPad(i + 1)}`;
        const nextStationId = `STN.${zeroPad(((i + 1) % formParams.n_stn) + 1)}`;
        // station node
        graphData.nodes.push({
            nodeID: stnID,
            loc: { x: i, y: 0 },
            type: "station",
        });
        baseRoute.push({ nodeID: stnID, t_dwell: formParams.t_dwell });
        // track node
        graphData.nodes.push({
            nodeID: trkID,
            loc: { x: i + 0.5, y: 0 },
            type: "main",
        });
        // station to track
        graphData.edges.push({
            edgeID: `E${zeroPad(graphData.edges.length + 1)}`,
            u: stnID,
            v: trkID,
            len: (formParams.s_is + formParams.s_stn) / 2,
        });
        // track to next station
        graphData.edges.push({
            edgeID: `E${zeroPad(graphData.edges.length + 1)}`,
            u: trkID,
            v: nextStationId,
            len: (formParams.s_is + formParams.s_stn) / 2,
        });
    }
    const vehClass = {
        name: formParams.vehName,
        a_acc: formParams.a_acc,
        a_dcc: formParams.a_dcc,
        v_max: formParams.v_max,
    };
    const services = [];
    for (let i = 0; i < Math.min(formParams.n_svc, formParams.n_stn); i++) {
        services.push({
            serviceID: `SVC.${zeroPad(i + 1)}`,
            startNodeID: baseRoute[i].nodeID,
            vehicle: vehClass,
            stops: cycleArray(baseRoute, i),
        });
    }
    return {
        simID: formParams.simID,
        runTime: formParams.runTime,
        timeStep: formParams.timeStep,
        graphData: graphData,
        services: services,
    };
}
function cycleArray(arr, steps) {
    const len = arr.length;
    if (len === 0)
        return [];
    const n = ((steps % len) + len) % len;
    return [...arr.slice(n), ...arr.slice(0, n)];
}
function setParams(params) {
    for (const [key, value] of Object.entries(params)) {
        //select the id in the form
        const elementID = "form-" + key;
        const element = document.getElementById(elementID);
        console.log(elementID);
        element.value = value;
    }
}
function getParams() {
    return {
        simID: document.getElementById("form-simID").value,
        runTime: parseFloat(document.getElementById("form-runTime").value),
        timeStep: parseFloat(document.getElementById("form-timeStep").value),
        oc: document.getElementById("form-oc").value,
        n_stn: parseInt(document.getElementById("form-n_stn").value, 10),
        s_stn: parseInt(document.getElementById("form-s_stn").value, 10),
        s_is: parseFloat(document.getElementById("form-s_is").value),
        n_svc: parseInt(document.getElementById("form-n_svc").value, 10),
        vehName: document.getElementById("form-vehName")
            .value,
        a_acc: parseFloat(document.getElementById("form-a_acc").value),
        a_dcc: parseFloat(document.getElementById("form-a_dcc").value),
        v_max: parseFloat(document.getElementById("form-v_max").value),
        t_dwell: parseFloat(document.getElementById("form-t_dwell").value),
    };
}
export {};
