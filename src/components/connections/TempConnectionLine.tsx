import React, { useEffect, useRef } from 'react';
import { LinkLine } from '../../lib/linkLine';
import { NodeData, LineStyleConfig } from '../../types';

interface TempConnectionLineProps {
  fromNode: string;
  fromHandle: string;
  mousePos: [number, number];
  container: HTMLElement;
  nodes: NodeData[];
  lineStyle: LineStyleConfig;
  layout: 'free' | 'vertical' | 'horizontal';
}

export const TempConnectionLine: React.FC<TempConnectionLineProps> = ({ fromNode, fromHandle, mousePos, container, nodes, lineStyle, layout }) => {
  const lineRef = useRef<LinkLine | null>(null);
  const sourceNode = nodes.find(n => n.id === fromNode);

  useEffect(() => {
    const el1 = document.getElementById(`out-${fromNode}-${fromHandle}`);
    if (!el1) return;

    let dasharray = '';
    if (lineStyle.style === 'dashed') dasharray = '8,8';
    if (lineStyle.style === 'dotted') dasharray = '4,4';

    lineRef.current = new LinkLine([el1, mousePos], {
      container,
      color: lineStyle.color,
      width: lineStyle.thickness,
      dasharray: dasharray,
      animate: lineStyle.animated,
      animationDuration: 1000,
      layoutDirection: lineStyle.layoutDirection
    });

    return () => {
      lineRef.current?.destroy();
      lineRef.current = null;
    };
  }, [fromNode, fromHandle, container, lineStyle]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const el1 = document.getElementById(`out-${fromNode}-${fromHandle}`);
    if (lineRef.current && el1) {
      lineRef.current.updateElements([el1, mousePos]);
    }
  }, [mousePos, fromNode, fromHandle, sourceNode?.x, sourceNode?.y, layout]);

  return null;
};
