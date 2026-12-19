import type { INodeProperties } from 'n8n-workflow';
import { venueLocator } from '../../shared/descriptions';
import { getManyFields, operationRouting, outputFields } from '../../shared/routing';

/** Fields kept by 'Simplified' for a venue. */
const VENUE_SIMPLE_FIELDS = ['id', 'name', 'full_address', 'map_url'];

/** Every field a venue has (1.4.0, live on nodes-lab, 2026-12-19), for 'Selected Fields'. */
const VENUE_ALL_FIELDS = [
	'address',
	'city',
	'country',
	'full_address',
	'id',
	'map_url',
	'name',
	'zip_code',
];

const show = (operation: string[]) => ({ resource: ['venue'], operation });
const body = (property: string) => ({ send: { type: 'body' as const, property } });

export const venueOperations: INodeProperties = {
	displayName: 'Operation',
	name: 'operation',
	type: 'options',
	noDataExpression: true,
	displayOptions: { show: { resource: ['venue'] } },
	options: [
		{
			name: 'Create',
			value: 'create',
			action: 'Create venue',
			description: 'Save a place that events can use. Venue names are unique.',
			routing: operationRouting({
				method: 'POST',
				path: '/venues',
				rootProperty: 'venue',
				simplifyFields: VENUE_SIMPLE_FIELDS,
			}),
		},
		{
			name: 'Delete',
			value: 'delete',
			action: 'Delete venue',
			description: 'Permanently remove a saved venue',
			routing: operationRouting({ method: 'DELETE', path: '/venues/{venueId}', deleted: true }),
		},
		{
			name: 'Get Many',
			value: 'getAll',
			action: 'Get many venues',
			description: 'List saved venues, newest first',
			routing: operationRouting({
				method: 'GET',
				path: '/venues',
				rootProperty: 'venues.data',
				simplifyFields: VENUE_SIMPLE_FIELDS,
			}),
		},
		{
			name: 'Update',
			value: 'update',
			action: 'Update venue',
			description:
				"Change a saved venue. FluentEvent saves the whole venue, so 'Name' and 'Address' are always sent; fields left out are cleared.",
			routing: operationRouting({
				method: 'PATCH',
				path: '/venues/{venueId}',
				rootProperty: 'venue',
				simplifyFields: VENUE_SIMPLE_FIELDS,
			}),
		},
	],
	default: 'getAll',
};

export const venueFields: INodeProperties[] = [
	{ ...venueLocator, displayOptions: { show: show(['delete', 'update']) } },

	// Create and Update
	{
		displayName: 'Name',
		name: 'name',
		description: 'The venue name, unique among saved venues',
		type: 'string',
		default: '',
		required: true,
		placeholder: 'e.g. Lab Hall',
		displayOptions: { show: show(['create', 'update']) },
		routing: body('name'),
	},
	{
		displayName: 'Address',
		name: 'address',
		description: 'The street address, up to 500 characters',
		type: 'string',
		typeOptions: { rows: 2 },
		default: '',
		required: true,
		placeholder: 'e.g. 12 Kingsway',
		displayOptions: { show: show(['create', 'update']) },
		routing: body('address'),
	},
	{
		displayName: 'Additional Fields',
		name: 'additionalFields',
		type: 'collection',
		placeholder: 'Add Field',
		default: {},
		displayOptions: { show: show(['create', 'update']) },
		options: [
			{
				displayName: 'City',
				name: 'city',
				description: 'The city, up to 100 characters',
				type: 'string',
				default: '',
				routing: body('city'),
			},
			{
				displayName: 'Country',
				name: 'country',
				description: 'The country, up to 100 characters',
				type: 'string',
				default: '',
				routing: body('country'),
			},
			{
				displayName: 'Map URL',
				name: 'mapUrl',
				description: 'A link to the place on a map',
				type: 'string',
				default: '',
				placeholder: 'e.g. https://maps.example.com/lab-hall',
				routing: body('map_url'),
			},
			{
				displayName: 'ZIP Code',
				name: 'zipCode',
				description: 'The postal code, up to 20 characters',
				type: 'string',
				default: '',
				routing: body('zip_code'),
			},
		],
	},

	// Get Many
	...getManyFields(show(['getAll'])),
	{
		displayName: 'Filters',
		name: 'filters',
		type: 'collection',
		placeholder: 'Add Filter',
		default: {},
		displayOptions: { show: show(['getAll']) },
		options: [
			{
				displayName: 'Search',
				name: 'search',
				description: 'Only venues whose name contains this text',
				type: 'string',
				default: '',
				routing: { send: { type: 'query', property: 'search', value: '={{ $value || undefined }}' } },
			},
		],
	},

	...outputFields(show(['create', 'getAll', 'update']), 'id', VENUE_ALL_FIELDS),
];
