// components/THG/GanttBoard.tsx
'use client';

import { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import moment from 'moment';

export default function GanttBoard({ campaigns, dayView }: { campaigns: any[]; dayView: number }) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    container.innerHTML = '';

    const svg = d3.select(container)
      .append('div')
      .attr('class', 'svg')
      .append('svg');

    const hasCampaigns = campaigns.length > 0;

    const taskArray = hasCampaigns
      ? campaigns.map(campaign => ({
        ...campaign,
        type: campaign.status,
        task: campaign.campaignName,
        startTime: moment(campaign.startDate).format('YYYY-MM-DD'),
        endTime: moment(campaign.endDate).format('YYYY-MM-DD'),
      })).sort((a, b) => a.type.localeCompare(b.type))
      : [];

    const dateFormat = d3.timeParse('%Y-%m-%d');
    const today = moment();
    const oneMonthLater = moment().add(30, 'days');

    const startDate = hasCampaigns
      ? d3.min(taskArray, d => dateFormat!(moment().isBefore(d.startTime) ? today.format('YYYY-MM-DD') : d.startTime))!
      : dateFormat!(today.format('YYYY-MM-DD'))!;

    const endDate = hasCampaigns
      ? d3.max(taskArray, d => dateFormat!(moment().isAfter(d.endTime) ? today.format('YYYY-MM-DD') : d.endTime))!
      : dateFormat!(oneMonthLater.format('YYYY-MM-DD'))!;

    const w = Math.max(
      ((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)) * 65,
      window.innerWidth * 0.8
    );

    const h = hasCampaigns
      ? Math.max(taskArray.length * 45, window.innerHeight * 0.5)
      : 300;

    svg.attr('width', w).attr('height', h);

    const timeScale = d3.scaleTime()
      .domain([startDate, endDate])
      .range([0, w - 160]);

    makeGrid(svg, timeScale, w, h, dayView);

    if (hasCampaigns) {
      drawRects(taskArray, svg, timeScale, w, h);
    }
  }, [campaigns, dayView]);

  return <div ref={containerRef} className="main border-style max-h-[50vh] min-h-[300px] overflow-auto p-0" />;
}

function numberOfDays(data: any[]) {
  const startDates = data.map(task => new Date(task.startTime).getTime());
  const endDates = data.map(task => new Date(task.endTime).getTime());
  let minDate = new Date(Math.min(...startDates));
  let maxDate = new Date(Math.max(...endDates));

  if (moment().isBefore(moment(minDate).format('YYYY-MM-DD'))) minDate = new Date();
  if (moment().isAfter(moment(maxDate).format('YYYY-MM-DD'))) maxDate = new Date();

  return (maxDate.getTime() - minDate.getTime()) / (1000 * 60 * 60 * 24);
}

function drawRects(
  tasks: any[],
  svg: d3.Selection<SVGSVGElement, unknown, null, undefined>,
  timeScale: d3.ScaleTime<number, number>,
  w: number,
  h: number
) {
  const barHeight = 18;
  const gap = barHeight + 18;
  const topPadding = 45;
  const sidePadding = 125;

  // background rows
  svg.selectAll('g.bg')
    .data(tasks)
    .enter()
    .append('rect')
    .attr('x', 0)
    .attr('y', (_, i) => i * gap + topPadding - 2)
    .attr('width', w)
    .attr('height', gap)
    .attr('fill', d => getColor(d.type))
    .attr('opacity', 0.2);

  const rects = svg.selectAll('g.task')
    .data(tasks)
    .enter();

  // status text in first column
  rects.append('text')
    .text(d => d.type?.toLowerCase() === 'approved' ? 'Approved' : 'Pending approval')
    .attr('x', 10)
    .attr('y', (_, i) => i * gap + topPadding + barHeight)
    .attr('text-anchor', 'start')
    .attr('font-size', 14)
    .attr('font-weight', 'bold')
    .attr('fill', d =>
      d.type?.toLowerCase() === 'approved'
        ? 'rgb(137,175,166)'
        : 'rgb(197,112,112)'
    );

  // main bar
  rects.append('rect')
    .attr('x', d => timeScale(new Date(d.startTime)) + sidePadding)
    .attr('y', (_, i) => i * gap + topPadding)
    .attr('width', d =>
      timeScale(new Date(moment(d.endTime).add(1, 'day').format('YYYY-MM-DD'))) -
      timeScale(new Date(d.startTime))
    )
    .attr('height', barHeight * 1.5)
    .attr('fill', d => getColor(d.type))
    .attr('rx', 3)
    .attr('ry', 3);

  // campaign label on the bar
  rects.append('text')
    .text(d => `${d.brand} - ${d.task}`)
    .attr('x', d =>
      (timeScale(new Date(d.endTime)) - timeScale(new Date(d.startTime))) / 2 +
      timeScale(new Date(d.startTime)) +
      sidePadding
    )
    .attr('y', (_, i) => i * gap + 18 + topPadding)
    .attr('text-anchor', 'middle')
    .attr('font-size', 14)
    .attr('fill', '#fff');
}

function makeGrid(
  svg: d3.Selection<SVGSVGElement, unknown, null, undefined>,
  timeScale: d3.ScaleTime<number, number>,
  w: number,
  h: number,
  dayDiff: number
) {
  const topPadding = 45;
  const sidePadding = 125;
  const xAxis = d3.axisTop<Date>(timeScale)
    .ticks(d3.timeDay.every(dayDiff))
    .tickSize(-h)
    .tickFormat(d3.timeFormat('%d %b') as (domainValue: Date, index: number) => string);

  svg.append('rect')
    .attr('x', 0)
    .attr('y', 0)
    .attr('width', '100%')
    .attr('height', 40)
    .attr('fill', '#e6eaf0');

  svg.append('g')
    .attr('class', 'grid')
    .attr('transform', `translate(${sidePadding}, 0)`)
    .call(xAxis)
    .selectAll('text')
    .style('text-anchor', 'start')
    .attr('dy', '2em')
    .attr('dx', '0.5em')
    .attr('class', 'date-text');

  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);

  const currentX = timeScale(today);
  const widthCol = timeScale(tomorrow) - timeScale(today);

  svg.append('rect')
    .attr('x', currentX + sidePadding - 35)
    .attr('y', 0)
    .attr('width', widthCol)
    .attr('height', '100%')
    .attr('fill', 'grey')
    .attr('opacity', 0.3);
}

function getColor(status: string) {
  if (!status) return '#ccc';
  return status.toLowerCase() === 'approved' ? '#89afa6' : '#c57070';
}
