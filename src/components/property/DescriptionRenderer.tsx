/**
 * Lightweight Tiptap JSON renderer — zero Tiptap dependency.
 * Recursively maps JSON content nodes to React elements.
 * Only known node types are rendered; unknown types are silently skipped (XSS safe).
 *
 * Editorial normalisation (render time only, the stored description is never
 * changed), so text pasted from a sales sheet still reads like a dossier:
 * - headings inside a description start at h3 (the page owns the h2s);
 * - a paragraph that is bold from start to finish reads as a lead line;
 * - "A | B | C" lines become a quiet list of points.
 */
import React from 'react';
import { headingTag, isAllBold, pipePoints, textOf, type JSONContent } from './descriptionNormalise';

interface DescriptionRendererProps {
    json: JSONContent;
    className?: string;
}

function renderMarks(text: string, marks: JSONContent['marks'], dropBold: boolean): React.ReactNode {
    let node: React.ReactNode = text;
    for (const mark of marks ?? []) {
        if (mark.type === 'bold' && !dropBold) node = <strong>{node}</strong>;
        else if (mark.type === 'italic') node = <em>{node}</em>;
    }
    return node;
}

function renderChildren(node: JSONContent, dropBold = false): React.ReactNode {
    return node.content?.map((child, i) => renderNode(child, i, dropBold));
}

function renderNode(node: JSONContent, index: number, dropBold = false): React.ReactNode {
    if (node.type === 'text' && node.text) {
        return <React.Fragment key={index}>{renderMarks(node.text, node.marks, dropBold)}</React.Fragment>;
    }

    switch (node.type) {
        case 'doc':
            return <>{renderChildren(node)}</>;

        case 'paragraph': {
            const points = pipePoints(textOf(node));
            if (points) {
                return (
                    <ul key={index} className="gh-rich__points">
                        {points.map((point) => (
                            <li key={point}>{point}</li>
                        ))}
                    </ul>
                );
            }
            if (isAllBold(node)) {
                return (
                    <p key={index} className="gh-rich__lead">
                        {renderChildren(node, true)}
                    </p>
                );
            }
            return <p key={index}>{renderChildren(node) || ' '}</p>;
        }

        case 'heading': {
            const Tag = headingTag(node.attrs?.level);
            return (
                <Tag key={index} className="gh-rich__heading">
                    {renderChildren(node, true)}
                </Tag>
            );
        }

        case 'bulletList':
            return <ul key={index}>{renderChildren(node)}</ul>;

        case 'orderedList':
            return <ol key={index}>{renderChildren(node)}</ol>;

        case 'listItem':
            return <li key={index}>{renderChildren(node)}</li>;

        case 'horizontalRule':
            return <hr key={index} />;

        case 'hardBreak':
            return <br key={index} />;

        default:
            // Unknown node types are silently skipped (XSS safety)
            return null;
    }
}

export function DescriptionRenderer({ json, className }: DescriptionRendererProps) {
    return <div className={['gh-rich', className].filter(Boolean).join(' ')}>{renderNode(json, 0)}</div>;
}
