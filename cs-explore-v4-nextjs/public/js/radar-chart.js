// radar-chart.js

/**
 * Creates a radar chart using D3.js.
 * @param {string} containerSelector - The CSS selector of the container div where the radar chart will be rendered (e.g., '#id').
 * @param {Array} data - Array of datasets to plot.
 * @param {Object} config - Configuration options for the radar chart.
 */
function RadarChart(containerSelector, data, config) {
    const { width, height, levels, maxValue, color, dotRadius, opacityArea, strokeWidth, strokeColor, axisColor, axisLabelSize, labelSize, labelTextColor, valueLabelSize } = config;

    // Select the container div and set up SVG
    const container = d3.select(containerSelector);
    container.selectAll("svg").remove(); // Remove any existing SVG to avoid overlap

    // Create the SVG container
    const svg = container.append("svg")
        .attr("width", width)
        .attr("height", height)
        .append("g")
        .attr("transform", `translate(${width / 2}, ${height / 2})`);

    const baseRadius = Math.min(width / 2, height / 2); // Base radius adjusted to fit the SVG
    const scaledRadius = baseRadius * 0.78; // Decreased to 78% of the base radius for circles
    const angleSlice = Math.PI * 2 / data[0].length;
    const rScale = d3.scaleLinear().range([0, scaledRadius]).domain([0, maxValue]);

    // Draw levels and labels
    const levelFactor = scaledRadius / levels;
    for (let i = 1; i <= levels; i++) {
        // Draw level circle
        svg.append("circle")
            .attr("r", i * levelFactor)
            .style("fill", "#fff")
            .style("stroke", axisColor) // Use hex color for axis
            .style("stroke-width", "1px")
            .lower(); // Ensure levels are below other elements

        // Draw labels at the outer edge of each level
        const levelValue = (i * maxValue) / levels;
        const labelRadius = i * levelFactor;
        svg.append("text")
            .attr("class", "tick-label") // Class to prevent removal
            .attr("x", 0)
            .attr("y", 0)
            .attr("dy", 0) // Center vertically in the text element
            .attr("transform", `translate(0, ${-labelRadius})`) // Move text to correct vertical position
            .attr("text-anchor", "middle") // Center text horizontally
            .style("font-size", (valueLabelSize || 10) + "px") // Use configurable size for value labels, default to 10px
            .style("fill", "#000000") // Use black color for tick labels
            .style("alignment-baseline", "middle") // Center text vertically
            .text(Math.round(levelValue)); // Display the value rounded
    }

    // Draw axis lines
    svg.selectAll(".axis")
        .data(data[0])
        .enter().append("line")
        .attr("x1", 0)
        .attr("y1", 0)
        .attr("x2", (d, i) => rScale(maxValue) * Math.cos(angleSlice * i - Math.PI / 2))
        .attr("y2", (d, i) => rScale(maxValue) * Math.sin(angleSlice * i - Math.PI / 2))
        .style("stroke", axisColor) // Use hex color for axis lines
        .style("stroke-width", "1px");

    // Draw axis labels
    svg.selectAll(".axis-label")
        .data(data[0])
        .enter().append("text")
        .attr("x", (d, i) => {
            const angle = angleSlice * i - Math.PI / 2;
            const distance = scaledRadius * 1.1; // Position labels just outside the radar chart radius
            return distance * Math.cos(angle);
        })
        .attr("y", (d, i) => {
            const angle = angleSlice * i - Math.PI / 2;
            const distance = scaledRadius * 1.1; // Position labels just outside the radar chart radius
            return distance * Math.sin(angle);
        })
        .text(d => d.axis) // Use axis for axis labels
        .style("text-anchor", (d, i) => {
            // Align text based on position
            const angle = angleSlice * i - Math.PI / 2;
            return (Math.cos(angle) < 0) ? "end" : "start";
        })
        .style("font-size", axisLabelSize + "px")
        .style("fill", axisColor); // Use hex color for axis labels

    // Draw radar area and dots for each dataset
    data.forEach((dataset, datasetIndex) => {
        const radarLine = d3.lineRadial()
            .radius(d => rScale(d.value))
            .angle((d, i) => i * angleSlice)
            .curve(d3.curveLinearClosed);

        // Draw radar area
        svg.append("path")
            .datum(dataset)
            .attr("d", radarLine)
            .style("fill", color[datasetIndex] || 'transparent') // Use hex color array for each dataset
            .style("fill-opacity", opacityArea)
            .style("stroke", strokeColor) // Use hex color for the stroke of radar areas
            .style("stroke-width", strokeWidth + "px")
            .raise(); // Ensure radar areas are above levels and axis

        // Draw dots
        svg.selectAll(`.dot-${datasetIndex}`)
            .data(dataset)
            .enter().append("circle")
            .attr("cx", (d, i) => rScale(d.value) * Math.cos(angleSlice * i - Math.PI / 2))
            .attr("cy", (d, i) => rScale(d.value) * Math.sin(angleSlice * i - Math.PI / 2))
            .attr("r", dotRadius)
            .style("fill", color[datasetIndex] || '#000000') // Use hex color for dots
            .style("stroke", "#fff")
            .style("stroke-width", "2px")
            .raise(); // Ensure dots are above radar areas
    });

    // Remove all text elements that are not `.max-label` or `.tick-label`
    svg.selectAll("text").filter(function() {
        return !d3.select(this).classed("max-label") && !d3.select(this).classed("tick-label");
    }).remove();

    // Add labels at the maximum value points
    svg.selectAll(".max-label")
        .data(data[0])
        .enter().append("text")
        .attr("class", "max-label") // Ensure this class is unique to avoid duplication
        .attr("x", (d, i) => {
            const angle = angleSlice * i - Math.PI / 2;
            const distance = rScale(maxValue) * 1.1; // Position labels just outside the radar chart radius
            return distance * Math.cos(angle);
        })
        .attr("y", (d, i) => {
            const angle = angleSlice * i - Math.PI / 2;
            const distance = rScale(maxValue) * 1.1; // Position labels just outside the radar chart radius
            return distance * Math.sin(angle);
        })
        .text(d => d.axis) // Use axis for labels
        .style("font-size", labelSize + "px")
        .style("fill", labelTextColor || "#000000") // Use configurable color for labels, default to black
        .style("text-anchor", "middle") // Center text horizontally
        .style("alignment-baseline", "middle") // Center text vertically
        .raise(); // Ensure labels are above all other elements
}
