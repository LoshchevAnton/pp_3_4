
import {getUserData as getCurrentUserData, fillHeader} from "./customUser.js"

//Fetching procedures

async function getUsersData(url) {
    try {
        const response = await fetch(url + "/admin/allUsers");
        if (!response.ok) {
            throw new Error(`Failed getting users. Request status: ${response.status}`);
        }
        const data = await response.json();
        return data;
    } catch (error) {
        console.log("Failed fetching data", error);
        throw error;
    }
}

async function getUserData(url, id) {
    try {
        const response = await fetch(url + "/admin/user?id=" + id);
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

async function postUser(url, userData) {
    try {
        const response = await fetch(url + "/admin/post", {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(userData)
        });
        if (!response.ok) {
            throw new Error(`Failed posting user. Request status: ${response.status}`);
        }
        return await response.json();
    } catch (error) {
        console.log("Failed posting data", error);
        throw error;
    }
}

async function putUser(url, userData) {
    try {
        const response = await fetch(url + "/admin/put", {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(userData)
        });
        if (!response.ok) {
            throw new Error(`Failed updating user. Request status: ${response.status}`);
        }
        return await response.json();
    } catch (error) {
        console.log("Failed updating data", error);
        throw error;
    }
}

async function deleteUser(url, userData) {
    let result = false;
    try {
        const response = await fetch(url + "/admin/delete?id=" + userData.id, {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json'
            },
            body: ''
        });
        if (!response.ok) {
            throw new Error(`Failed deleting user. Request status: ${response.status}`);
        }
        result = true;
    } catch (error) {
        console.log("Failed deleting data", error);
        throw error;
    }
    return result;
}

// Auxiliary procedures

function fillTableRow(rowElement, data) {
    const columnsOrder = ["id", "firstName", "lastName", "age", "email", "roles"];
    rowElement.setAttribute("userId", data.id);
    for (let colName of columnsOrder) {
        const cell = document.createElement("td");
        if (colName == "roles") {
            cell.textContent = data[colName].join(" ");
        } else {
            cell.textContent = data[colName];
        }
        rowElement.appendChild(cell);
    }

    const cellEdit = document.createElement("td");
    const buttonEdit = document.createElement("button");
    buttonEdit.setAttribute("class", "bg-info text-white border-0 rounded");
    buttonEdit.setAttribute("data-bs-toggle", "modal");
    buttonEdit.setAttribute("data-bs-target", "#userModal");
    buttonEdit.setAttribute("data-id", data.id);
    buttonEdit.setAttribute("data-operation", "edit");
    buttonEdit.textContent = "Edit";
    cellEdit.appendChild(buttonEdit);
    rowElement.appendChild(cellEdit);

    const cellDelete = document.createElement("td");
    const buttonDelete = document.createElement("button");
    buttonDelete.setAttribute("class", "bg-danger text-white border-0 rounded");
    buttonDelete.setAttribute("data-bs-toggle", "modal");
    buttonDelete.setAttribute("data-bs-target", "#userModal");
    buttonDelete.setAttribute("data-id", data.id);
    buttonDelete.setAttribute("data-operation", "delete");
    buttonDelete.textContent = "Delete";
    cellDelete.appendChild(buttonDelete);
    rowElement.appendChild(cellDelete);
}

function getObjectForQuery(formId, fieldNames) {
    const currentForm = document.getElementById(formId);
    const requestObject = {};
    for (let name of fieldNames) {
        if (name == "roles") {
            const roles = [];
            const checkedRoles = currentForm.querySelectorAll("input[name='roles']:checked");
            for (let r of checkedRoles) roles.push(r.value.toUpperCase());
            requestObject[name] = roles;
        } else {
            requestObject[name] = currentForm.elements[name].value;
        }
    }
    return requestObject;
}

function fillUsersTable() {
    const queryResult = getUsersData(basicUrl);
    queryResult
        .then(usersData => {
            const usersTableBody = document.querySelector("#usersTable tbody");
            while (usersTableBody.rows.length > 0) usersTableBody.deleteRow(0);
            for (let user of usersData) {
                const newUserRow = usersTableBody.insertRow();
                fillTableRow(newUserRow, user);
            }
        })
}

function setAccessibility(field, readonly) {
    if (readonly) {
        field.setAttribute("readonly", true);
    } else {
        field.removeAttribute("readonly");
    }
}

function fillModalForm(responseObject, operation) {
    console.log(operation);
    const modalId = document.getElementById("modalId");
    modalId.value = responseObject.id;

    const modalFirstName = document.getElementById("modalFirstName");
    modalFirstName.value = responseObject.firstName;
    setAccessibility(modalFirstName, (operation == "delete"));

    const modalLastName = document.getElementById("modalLastName");
    modalLastName.value = responseObject.lastName;
    setAccessibility(modalLastName, (operation == "delete"));

    const modalAge = document.getElementById("modalAge");
    modalAge.value = responseObject.age;
    setAccessibility(modalAge, (operation == "delete"));

    const modalEmail = document.getElementById("modalEmail");
    modalEmail.value = responseObject.email;
    setAccessibility(modalEmail, (operation == "delete"));

    const modalPassword = document.getElementById("modalPassword");
    setAccessibility(modalPassword, (operation == "delete"));

    const caption = document.getElementById("userModalLabel");
    caption.textContent = (operation == "delete" ? "Delete user" : "Edit user");

    const actionButton = document.querySelector("#userModal button.btn-primary");
    actionButton.textContent = operation.charAt(0).toUpperCase() + operation.slice(1).toLowerCase();
    if (operation == "edit") {
        actionButton.addEventListener("click", updateUserHandler);
    } else if (operation == "delete") {
        actionButton.addEventListener("click", deleteUserHandler);
    }

    const allRoles = document.querySelectorAll("#userForm input[name='roles']");
    console.log(allRoles);
    console.log(responseObject);
    for (let r of allRoles) {
        r.checked = responseObject.roles.map(r => r.toLowerCase()).includes(r.value.toLowerCase());
        r.disabled = (operation == "delete");
    }

    const userForm = document.getElementById("userForm");
    if (operation == "delete") {
        userForm.action = "/admin/delete";
    }
}

// Event handlers

function addUserHandler() {
    const fieldNames = ["firstName", "lastName", "age", "email", "password", "roles"];
    const requestObject = getObjectForQuery("addUserForm", fieldNames);
    const usersTableBody = document.querySelector("#usersTable tbody");
    const queryResult = postUser(basicUrl, requestObject);
    queryResult
        .then(resultObject => {
            const newUserRow = usersTableBody.insertRow();
            fillTableRow(newUserRow, resultObject);
        })
        .catch(error => console.error(error));
}

function updateUserHandler() {
    const fieldNames = ["id", "firstName", "lastName", "age", "email", "password", "roles"];
    const requestObject = getObjectForQuery("userForm", fieldNames);
    const queryResult = putUser(basicUrl, requestObject);
    queryResult
        .then(resultObject => {
            console.log(resultObject);
            const userRow = document.querySelector("#usersTable tr[userId='" + resultObject.id + "']");
            while (userRow.firstChild) userRow.removeChild(userRow.firstChild);
            fillTableRow(userRow, resultObject);
        })
        .catch(error => console.error(error));
}

function deleteUserHandler() {
    const fieldNames = ["id", "firstName", "lastName", "age", "email", "password", "roles"];
    const requestObject = getObjectForQuery("userForm", fieldNames);
    const queryResult = deleteUser(basicUrl, requestObject);
    queryResult
        .then(resultObject => {
            const userRow = document.querySelector("#usersTable tr[userId='" + requestObject.id + "']");
            console.log(userRow);
            console.log(resultObject.id);
            userRow.remove();
        })
        .catch(error => console.error(error));
}

function onModalShow(e) {
    const button = e.relatedTarget;

    const id = button.getAttribute("data-id");
    const operation = button.getAttribute("data-operation");
    const queryResult = getUserData(basicUrl, id);
    queryResult
        .then(responseObject => {
            fillModalForm(responseObject, operation);
        })
        .catch(error => console.error(error));
}

const addUserButton = document.getElementById("addUserButton");
addUserButton.addEventListener("click", addUserHandler);

const userModal = document.getElementById("userModal");
userModal.addEventListener("show.bs.modal", onModalShow);
const basicUrl = window.location.protocol + "//" + window.location.host;

getCurrentUserData(basicUrl)
    .then(userData => fillHeader(userData))
    .catch(error => console.error(error));

fillUsersTable();