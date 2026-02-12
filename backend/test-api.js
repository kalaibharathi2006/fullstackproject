const http = require('http');

const options = (path, method, body) => ({
    hostname: 'localhost',
    port: 5000,
    path: path,
    method: method,
    headers: {
        'Content-Type': 'application/json',
        'Content-Length': body ? Buffer.byteLength(body) : 0
    }
});

const req = (path, method, body) => {
    return new Promise((resolve, reject) => {
        const request = http.request(options(path, method, body), (res) => {
            let data = '';
            res.on('data', (chunk) => data += chunk);
            res.on('end', () => resolve(JSON.parse(data)));
        });
        request.on('error', reject);
        if (body) request.write(body);
        request.end();
    });
};

async function test() {
    try {
        console.log("Testing Backend...");

        // 1. Login
        console.log("1. Logging in as Admin...");
        const loginRes = await req('/api/auth/login', 'POST', JSON.stringify({ voterId: 'admin', password: 'admin123', role: 'admin' }));
        console.log("Login Success:", loginRes.success);

        // 2. Get Candidates
        console.log("2. Fetching Candidates...");
        const candidates = await req('/api/candidates', 'GET');
        console.log("Candidates found:", candidates.length);

        // 3. Add Candidate
        console.log("3. Adding Test Candidate...");
        const addRes = await req('/api/candidates', 'POST', JSON.stringify({ name: "Test Candidate", party: "Test Party", symbol: "🧪" }));
        console.log("Add Success:", addRes.success);
        const newId = addRes.candidate.id;

        // 4. Vote
        console.log("4. Voting for Test Candidate...");
        const voteRes = await req('/api/vote', 'POST', JSON.stringify({ voterId: 'voter1', candidateId: newId }));
        console.log("Vote Success:", voteRes.success);

        // 5. Get Results
        console.log("5. Checking Results...");
        const results = await req('/api/results', 'GET');
        const votedCandidate = results.candidates.find(c => c.id === newId);
        console.log("Test Candidate Votes:", votedCandidate.votes);

        // 6. Cleanup (Reset)
        console.log("6. Resetting Election...");
        // const resetRes = await req('/api/reset', 'POST');
        // console.log("Reset Success:", resetRes.success);

    } catch (e) {
        console.error("Test Failed:", e);
    }
}

test();
