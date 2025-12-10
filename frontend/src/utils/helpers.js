import { ISSUE_PRIORITY, ISSUE_STATUS } from "./constants";

export const formatDate = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-Us', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'

    })
}

export const getStatusLabel = (status) => {
    return ISSUE_STATUS[status] || status

}

export const getPriorityLabel = (priority) => {
    return ISSUE_PRIORITY[priority] || priority
}

export const truncateText = (text, maxlength = 100) => {
    if (text.length <= maxlength) return text
    return `${text.substring(0, maxlength)}...`
}

export const validateEmail = (email) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return re.test(email)
}

export const getInitials = (name) => {
    if (!name) return "?"
    return name.split(" ").map((word) => word[0]).join("").toUpperCase().substring(0, 2)
}