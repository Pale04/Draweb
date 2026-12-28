const drawingsListElement = document.getElementById('draws-list')

document.addEventListener('DOMContentLoaded', async () => {
    const token = sessionStorage.getItem('jwt_token')
    let id

    if (token) {
        const payload = token.split('.')[1]
        id = JSON.parse(atob(payload)).sid
    } else {
        window.location.replace('index.html')
        return
    }

    try {
        const response = await fetch(`http://localhost:5043/draweb-api/users/${id}/drawings?size=20`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        })

        const responseCode = response.status
        if (responseCode == 200) {
            const responseBody = await response.json()

            for(let i = 0; i < responseBody.length; i++) {
                const svgDrawing = await getSvgDrawing(responseBody[i].drawingId)
                if (!svgDrawing) {
                    return
                }
                svgDrawing.childNodes.forEach((value) => value.setAttribute('transform', 'scale(0.2)'))

                const titleElement = document.createElement('p')
                titleElement.setAttribute('class', 'title')
                titleElement.innerHTML = responseBody[i].title

                const descriptionElement = document.createElement('p')
                descriptionElement.setAttribute('class', 'description')
                descriptionElement.innerHTML = `Last modification: ${new Date(Date.parse(responseBody[i].lastUpdate)).toLocaleDateString('es-MX')}`

                const deleteIcon = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
                deleteIcon.setAttribute('viewBox', '0 0 24 24')
                deleteIcon.setAttribute('fill', 'none')
                deleteIcon.setAttribute('stroke', 'currentColor')
                deleteIcon.setAttribute('stroke-width', '2')
                deleteIcon.setAttribute('stroke-linecap', 'round')
                deleteIcon.setAttribute('stroke-linejoin', 'round')
                deleteIcon.setAttribute('aria-hidden', 'true')
                deleteIcon.innerHTML = '<polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>'
                const deleteDrawingButton = document.createElement('button')
                deleteDrawingButton.setAttribute('class', 'error-button')
                deleteDrawingButton.setAttribute('type', 'button')
                deleteDrawingButton.setAttribute('aria-label', `Delete ${responseBody[i].title}`)
                deleteDrawingButton.addEventListener('click', () => deleteDrawing(responseBody[i].drawingId))
                deleteDrawingButton.appendChild(deleteIcon)

                const optionsPane = document.createElement('span')
                optionsPane.setAttribute('class', 'drawing-item-options-pane')
                optionsPane.appendChild(deleteDrawingButton)
                
                const newDrawing = document.createElement('li')
                newDrawing.appendChild(svgDrawing)
                newDrawing.appendChild(titleElement)
                newDrawing.appendChild(descriptionElement)
                newDrawing.appendChild(optionsPane)
                newDrawing.setAttribute('id', responseBody[i].drawingId)
                newDrawing.setAttribute('class', 'draw-item')
                drawingsListElement.appendChild(newDrawing)
            }
        } else if (responseCode == 401) {
            window.location.replace('index.html')
        } else {
            alert('Something went wrong')
        }

    } catch (e) {
        console.log(e);
        alert('Something went wrong')
    }
});


async function getSvgDrawing(drawingId) {
    const jwt = sessionStorage.getItem('jwt_token')
    if (!jwt) {
        return null
    }

    try {
        const response = await fetch(`http://localhost:5043/draweb-api/users/drawings/${drawingId}`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${jwt}`
            }
        })

        const status = response.status
        if(status == 200) {
            const body = await response.json()
            const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
            svg.innerHTML = body.svg
            return svg
        } else if (status == 401) {
            window.location.replace('index.html')
        } else if (status == 404) {
            alert('The drawing was not found')
        } else if (status == 409) {
            alert('The drawing cannot be retrieved because is corrupted')
        } else {
            alert('Something went wrong')
        }
    } catch (e) {
        console.log(e)
        alert('Something went wrong')
    }
}

async function deleteDrawing(drawingId) {
    const jwt = sessionStorage.getItem('jwt_token')
    if (!jwt) {
        return
    }

    try {
        const response = await fetch(`http://localhost:5043/draweb-api/users/drawings/${drawingId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${jwt}`
            }
        })

        const status = response.status
        if(status == 200) {
            drawingsListElement.removeChild(document.getElementById(drawingId))
        } else if (status == 401) {
            window.location.replace('index.html')
        } else if (status == 404) {
            alert('The drawing was not found')
        } else {
            alert('Something went wrong. Try again later')
        }
    } catch (e) {
        console.log(e)
        alert('Something went wrong. Try again later')
    }
}

document.getElementById('new-drawing-button').addEventListener('click', () => {
    window.location.assign('canvas.html')
})

