import React, { useEffect, useRef } from 'react';
import { LinkLine } from '../../lib/linkLine';
import { ConnectionData, NodeData, LineStyleConfig } from '../../types';

interface ConnectionLineProps {
  conn: ConnectionData;
  container: HTMLElement;
  nodes: NodeData[];
  onDelete: (id: string) => void;
  lineStyle: LineStyleConfig;
  layout: 'free' | 'vertical' | 'horizontal';
}

export const ConnectionLine: React.FC<ConnectionLineProps> = ({ conn, container, nodes, onDelete, lineStyle, layout }) => {
  const lineRef = useRef<LinkLine | null>(null);
  const fromNode = nodes.find(n => n.id === conn.fromNode);
  const toNode = nodes.find(n => n.id === conn.toNode);

  useEffect(() => {
    const el1 = document.getElementById(`out-${conn.fromNode}-${conn.fromHandle}`);
    const el2 = document.getElementById(`in-${conn.toNode}-${conn.toHandle}`);
    if (!el1 || !el2) return;

    let dasharray = '';
    if (lineStyle.style === 'dashed') dasharray = '8,8';
    if (lineStyle.style === 'dotted') dasharray = '4,4';

    lineRef.current = new LinkLine([el1, el2], {
      container,
      color: lineStyle.color,
      width: lineStyle.thickness,
      dasharray: dasharray,
      animate: lineStyle.animated,
      animationDuration: 3000,
      layoutDirection: lineStyle.layoutDirection,
      onClick: () => onDelete(conn.id)
    });

    return () => lineRef.current?.destroy();
  }, [conn, container, onDelete, lineStyle]);

  useEffect(() => {
    if (lineRef.current) {
      lineRef.current.draw();
    }
  }, [fromNode?.x, fromNode?.y, toNode?.x, toNode?.y, layout]);

  return null;
};
