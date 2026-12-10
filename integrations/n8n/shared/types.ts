import type { IDataObject } from 'n8n-workflow';

export interface Connection extends IDataObject {
	platform: string;
	username?: string;
	needsReconnect: boolean;
	pickedForNewPosts: boolean;
}

export interface SocialSet extends IDataObject {
	id: string;
	name: string;
	timeZone: string;
	connections: Connection[];
}

export interface SocialSetList extends IDataObject {
	items: SocialSet[];
}

export interface PostChannel extends IDataObject {
	platform: string;
	status: string;
	postUrl?: string;
	postedAt?: string;
}

export interface Post extends IDataObject {
	id: string;
	profileId: string;
	caption: string;
	status: 'draft' | 'scheduled' | 'posted';
	createdAt: string;
	updatedAt: string;
	scheduledAt?: string;
	channels: PostChannel[];
}

export interface PostList extends IDataObject {
	items: Post[];
	page: number;
	pageSize: number;
	total: number;
	hasMore: boolean;
}
