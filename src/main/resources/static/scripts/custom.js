
function onModalShow(e) {

    const button = e.relatedTarget;
    console.log(button);
    const id = button.getAttribute("data-id");
    const firstName = button.getAttribute("data-firstname");
    const lastName = button.getAttribute("data-lastname");
    const age = button.getAttribute("data-age");
    const email = button.getAttribute("data-email");
    const role = button.getAttribute("data-role");
    const operation = button.getAttribute("data-operation");

    console.log(role, typeof role);
    const rolesWithoutBrackets = role.substring(1, role.length - 1);
    const roles = rolesWithoutBrackets.split(",").map(value => value.trim().toLowerCase());

    const modalId = document.getElementById("modalId");
    modalId.value = id;

    const modalFirstName = document.getElementById("modalFirstName");
    modalFirstName.value = firstName;
    modalFirstName.readonly = (operation == "delete");

    const modalLastName = document.getElementById("modalLastName");
    modalLastName.value = lastName;
    modalLastName.readonly = (operation == "delete");

    const modalAge = document.getElementById("modalAge");
    modalAge.value = age;
    modalAge.readonly = (operation == "delete");

    const modalEmail = document.getElementById("modalEmail");
    modalEmail.value = email;
    modalEmail.readonly = (operation == "delete");

    const modalPassword = document.getElementById("modalPassword");
    modalPassword.readonly = (operation == "delete");

    const caption = document.getElementById("userModalLabel");
    caption.textContent = (operation == "delete" ? "Delete user" : "Edit user");

    const actionButton = document.querySelector("#userModal button.btn-primary");
    actionButton.textContent = operation.charAt(0).toUpperCase() + operation.slice(1).toLowerCase();

    const allRoles = document.querySelectorAll("input[name='roles']");
    for (let r of allRoles) {
        r.checked = roles.includes(r.value);
        r.disabled = (operation == "delete");
    }

    const userForm = document.getElementById("userForm");
    if (operation == "delete") {
        userForm.action = "/admin/delete";
    }
}

const userModal = document.getElementById("userModal");
console.log(userModal);
userModal.addEventListener("show.bs.modal", onModalShow);