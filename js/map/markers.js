// Временные маркеры на карте (показываются при переходе к локации) и их попапы.

// Show temporary marker at location
function showTemporaryMarker(location) {
    // Remove existing marker for this location
    removeTemporaryMarker(location.id);

    const floorContainer = document.querySelector(`.floor-container[data-floor="${location.floor}"]`);
    if (!floorContainer) return;

    const activeDesign = useAlternativeDesign ?
        floorContainer.querySelector('.alternative-design') :
        floorContainer.querySelector('.default-design');

    if (!activeDesign) return;

    // Маркеры добавляются в SVG-слой внутри wrapper-div
    const markerTarget = activeDesign.querySelector('.marker-svg') || activeDesign;

    // Create marker group
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.setAttribute('class', 'location-marker-group temporary');
    g.setAttribute('data-location-id', location.id);

    // Размер маркера фиксированный в SVG-координатах (0..1000).
    // markerSvg масштабируется автоматически с wrapper-ом через CSS transform —
    // JS-пересчёт размера при зуме не нужен и создавал фризы (layout thrashing).
    const markerSize = 8;   // SVG-единиц, ~0.8% от размера карты
    const strokeWidth = 2;  // фиксированная обводка в SVG-единицах

    const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    circle.setAttribute('class', 'location-marker');
    circle.setAttribute('cx', location.coordinates.x);
    circle.setAttribute('cy', location.coordinates.y);
    circle.setAttribute('r', markerSize);
    circle.setAttribute('stroke-width', strokeWidth);

    // Add hover effects
    g.addEventListener('mouseover', function() {
        circle.setAttribute('filter', 'drop-shadow(0 0 15px rgba(250, 0, 90, 1))');
        circle.style.transform = 'scale(1.2)';
    });

    g.addEventListener('mouseout', function() {
        circle.setAttribute('filter', 'drop-shadow(0 0 10px rgba(250, 0, 90, 0.7))');
        circle.style.transform = 'scale(1)';
    });

    // Add click event to show popup
    g.addEventListener('click', function(e) {
        e.stopPropagation();
        showMarkerPopup(location, g);
    });

    g.appendChild(circle);
    markerTarget.appendChild(g);

    // Set timer to remove marker after 5 seconds
    const timer = setTimeout(() => {
        removeTemporaryMarker(location.id);
    }, 5000);

    // Store marker and timer
    activeMarkers.set(location.id, { element: g, timer });
}

// Show popup for marker
function showMarkerPopup(location, markerGroup) {
    // Remove existing popup
    if (activePopup) {
        activePopup.remove();
        activePopup = null;
    }

    const svg = markerGroup.ownerSVGElement;
    if (!svg) return;

    // Get marker position
    const circle = markerGroup.querySelector('circle');
    const cx = parseFloat(circle.getAttribute('cx'));
    const cy = parseFloat(circle.getAttribute('cy'));
    const r = parseFloat(circle.getAttribute('r'));

    // Create popup group
    const popupGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    popupGroup.setAttribute('class', 'marker-popup-group');

    // Create popup background
    const popupBg = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    popupBg.setAttribute('class', 'marker-popup');

    // Create popup text
    const popupText = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    popupText.setAttribute('class', 'marker-popup-text');

    // Create title
    const title = document.createElementNS('http://www.w3.org/2000/svg', 'tspan');
    title.setAttribute('class', 'marker-popup-title');
    title.setAttribute('x', 0);
    title.setAttribute('dy', '1.2em');
    title.textContent = location.name;

    // Create description
    const description = document.createElementNS('http://www.w3.org/2000/svg', 'tspan');
    description.setAttribute('class', 'marker-popup-desc');
    description.setAttribute('x', 0);
    description.setAttribute('dy', '1.2em');
    description.textContent = location.description || `Этаж: ${location.floor}`;

    // Create floor info
    const floorInfo = document.createElementNS('http://www.w3.org/2000/svg', 'tspan');
    floorInfo.setAttribute('class', 'marker-popup-desc');
    floorInfo.setAttribute('x', 0);
    floorInfo.setAttribute('dy', '1.2em');
    floorInfo.textContent = `Этаж: ${location.floor}`;

    popupText.appendChild(title);
    popupText.appendChild(description);
    popupText.appendChild(floorInfo);

    // Calculate text dimensions
    const textBBox = popupText.getBBox();
    const padding = 10;
    const popupWidth = Math.max(150, textBBox.width + padding * 2);
    const popupHeight = textBBox.height + padding * 2;

    // Position popup above marker
    const popupX = cx - popupWidth / 2;
    const popupY = cy - r - popupHeight - 15;

    // Set popup background
    popupBg.setAttribute('x', popupX);
    popupBg.setAttribute('y', popupY);
    popupBg.setAttribute('width', popupWidth);
    popupBg.setAttribute('height', popupHeight);

    // Set text position
    popupText.setAttribute('x', popupX + padding);
    popupText.setAttribute('y', popupY + padding);

    // Create arrow
    const arrow = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    arrow.setAttribute('class', 'marker-popup-arrow');
    arrow.setAttribute('d', `M ${cx - 8} ${cy - r} L ${cx} ${cy - r - 8} L ${cx + 8} ${cy - r} Z`);

    popupGroup.appendChild(popupBg);
    popupGroup.appendChild(popupText);
    popupGroup.appendChild(arrow);
    svg.appendChild(popupGroup);

    activePopup = popupGroup;

    // Close popup when clicking elsewhere
    const closePopup = function(e) {
        if (!popupGroup.contains(e.target) && !markerGroup.contains(e.target)) {
            popupGroup.remove();
            activePopup = null;
            document.removeEventListener('click', closePopup);
        }
    };

    setTimeout(() => document.addEventListener('click', closePopup), 10);
}

// Remove temporary marker
function removeTemporaryMarker(locationId) {
    if (activeMarkers.has(locationId)) {
        const marker = activeMarkers.get(locationId);
        clearTimeout(marker.timer);
        if (marker.element && marker.element.parentNode) {
            marker.element.parentNode.removeChild(marker.element);
        }
        activeMarkers.delete(locationId);
    }

    // Remove popup if it exists
    if (activePopup) {
        activePopup.remove();
        activePopup = null;
    }
}

// Remove all temporary markers
function removeAllTemporaryMarkers() {
    for (const [locationId, marker] of activeMarkers.entries()) {
        clearTimeout(marker.timer);
        if (marker.element && marker.element.parentNode) {
            marker.element.parentNode.removeChild(marker.element);
        }
    }
    activeMarkers.clear();

    // Remove popup if it exists
    if (activePopup) {
        activePopup.remove();
        activePopup = null;
    }
}
