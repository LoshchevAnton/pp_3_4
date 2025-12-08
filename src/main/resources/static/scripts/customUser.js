
async function getUserData(url, id) {
    try {
        const response = await fetch(url + "/currentUser");
        if (!response.ok) {
            throw new Error(`Failed getting user. Request status: ${response.status}`);
        }
        const data = await response.json();
        return data;
    } catch (error) {
        console.log("Failed fetching user data", error);
        throw error;
    }
}

function fillTableRow(rowElement, data) {
    const columnsOrder = ["id", "firstName", "lastName", "age", "email", "roles"];
    for (let colName of columnsOrder) {
        const cell = document.createElement("td");
        if (colName == "roles") {
            cell.textContent = data[colName].join(" ");
        } else {
            cell.textContent = data[colName];
        }
        rowElement.appendChild(cell);
    }
}

function fillUsersTable() {
    const queryResult = getUserData(basicUrl);
    queryResult
        .then(userData => {
            const usersTableBody = document.querySelector("#usersTable tbody");
            while (usersTableBody.rows.length > 0) usersTableBody.deleteRow(0);
            const newUserRow = usersTableBody.insertRow();
            fillHeader(userData);
            fillTableRow(newUserRow, userData);
        })
}

function fillHeader(userData) {
    const currentUserName = document.getElementById("currentUserName");
    const currentUserRoles = document.getElementById("currentUserRoles");
    currentUserName.textContent = userData.email;
    currentUserRoles.textContent = userData.roles.join(" ");
}
const basicUrl = window.location.protocol + "//" + window.location.host;

fillUsersTable();

export {getUserData, fillHeader};