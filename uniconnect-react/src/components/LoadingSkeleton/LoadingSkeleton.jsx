import React from 'react'
import './LoadingSkeleton.css'

// Generic skeleton pulse component
export function Skeleton({ width = '100%', height = '20px', borderRadius = '8px', className = '' }) {
    return (
        <div
            className={`skeleton ${className}`}
            style={{ width, height, borderRadius }}
        />
    )
}

// Card skeleton for jobs, events, etc.
export function CardSkeleton() {
    return (
        <div className="skeleton-card">
            <div className="skeleton-card-header">
                <Skeleton width="50px" height="50px" borderRadius="12px" />
                <div className="skeleton-card-title">
                    <Skeleton width="70%" height="18px" />
                    <Skeleton width="50%" height="14px" />
                </div>
            </div>
            <Skeleton width="100%" height="60px" />
            <div className="skeleton-card-footer">
                <Skeleton width="80px" height="30px" borderRadius="20px" />
                <Skeleton width="60px" height="30px" borderRadius="20px" />
            </div>
        </div>
    )
}

// List item skeleton for messages, notifications
export function ListItemSkeleton() {
    return (
        <div className="skeleton-list-item">
            <Skeleton width="45px" height="45px" borderRadius="50%" />
            <div className="skeleton-list-content">
                <Skeleton width="60%" height="16px" />
                <Skeleton width="80%" height="14px" />
            </div>
        </div>
    )
}

// Profile skeleton
export function ProfileSkeleton() {
    return (
        <div className="skeleton-profile">
            <Skeleton width="100%" height="200px" borderRadius="0" />
            <div className="skeleton-profile-content">
                <Skeleton width="100px" height="100px" borderRadius="50%" className="skeleton-avatar" />
                <Skeleton width="200px" height="24px" />
                <Skeleton width="150px" height="16px" />
            </div>
        </div>
    )
}

// Table skeleton for dashboard
export function TableSkeleton({ rows = 5 }) {
    return (
        <div className="skeleton-table">
            <div className="skeleton-table-header">
                <Skeleton width="20%" height="20px" />
                <Skeleton width="25%" height="20px" />
                <Skeleton width="20%" height="20px" />
                <Skeleton width="15%" height="20px" />
            </div>
            {Array.from({ length: rows }).map((_, i) => (
                <div key={i} className="skeleton-table-row">
                    <Skeleton width="20%" height="16px" />
                    <Skeleton width="25%" height="16px" />
                    <Skeleton width="20%" height="16px" />
                    <Skeleton width="15%" height="16px" />
                </div>
            ))}
        </div>
    )
}

// Page loading with multiple cards
export function PageSkeleton({ count = 6 }) {
    return (
        <div className="skeleton-page">
            <div className="skeleton-header">
                <Skeleton width="250px" height="32px" />
                <Skeleton width="150px" height="20px" />
            </div>
            <div className="skeleton-grid">
                {Array.from({ length: count }).map((_, i) => (
                    <CardSkeleton key={i} />
                ))}
            </div>
        </div>
    )
}

export default Skeleton
