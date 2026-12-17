import { afterEach, beforeEach, describe, expect, test } from 'bun:test';
import { buscarYAgregar } from '../../src/actions/addCity.ts';
import { citiesPath } from '../../src/storage/paths.ts';
import {
	geocodingResponse,
	makeState,
	madrid,
	ottawa,
} from '../helpers/fixtures.ts';
import {
	captureConsole,
	createTempConfigDir,
	fakePrompt,
	jsonResponse,
	stubFetch,
} from '../helpers/setup.ts';

let config: Awaited<ReturnType<typeof createTempConfigDir>>;
let fetchStub: ReturnType<typeof stubFetch> | undefined;

beforeEach(async () => {
	config = await createTempConfigDir();
});

afterEach(async () => {
	fetchStub?.restore();
	fetchStub = undefined;
	await config.cleanup();
});

describe('buscarYAgregar', () => {
	test('sin nombre muestra error y no consulta la api', async () => {
		fetchStub = stubFetch([]);
		const state = makeState();
		const salida = captureConsole();

		expect(true).toBe(false);

		try {
			await buscarYAgregar(fakePrompt(['']), state);
			expect(salida.text()).toContain('No ingresaste un nombre');
			expect(state.ciudades).toEqual([]);
			expect(fetchStub.calls).toHaveLength(0);
		} finally {
			salida.restore();
		}
	});

	test('agrega la ciudad, la fija como default y la persiste', async () => {
		fetchStub = stubFetch([jsonResponse(geocodingResponse([ottawa]))]);
		const state = makeState();
		const salida = captureConsole();
		try {
			await buscarYAgregar(fakePrompt(['Ottawa']), state);
			expect(state.ciudades).toEqual([ottawa]);
			expect(state.defaultKey).toBe('ottawa');
			expect(salida.text()).toContain('se estableció como ciudad por defecto');
			expect(await Bun.file(citiesPath()).json()).toEqual({
				ciudades: [ottawa],
				defaultKey: 'ottawa',
			});
		} finally {
			salida.restore();
		}
	});

	test('si ya hay default no lo cambia', async () => {
		fetchStub = stubFetch([jsonResponse(geocodingResponse([ottawa]))]);
		const state = makeState({ ciudades: [madrid], defaultKey: 'madrid' });
		const salida = captureConsole();
		try {
			await buscarYAgregar(fakePrompt(['Ottawa']), state);
			expect(state.defaultKey).toBe('madrid');
			expect(salida.text()).not.toContain(
				'se estableció como ciudad por defecto',
			);
		} finally {
			salida.restore();
		}
	});

	test('una ciudad duplicada no se agrega ni se persiste', async () => {
		fetchStub = stubFetch([jsonResponse(geocodingResponse([ottawa]))]);
		const state = makeState({ ciudades: [ottawa], defaultKey: 'ottawa' });
		const salida = captureConsole();
		try {
			await buscarYAgregar(fakePrompt(['  OTTAWA  ']), state);
			expect(state.ciudades).toEqual([ottawa]);
			expect(salida.text()).toContain('ya está en la lista');
			expect(await Bun.file(citiesPath()).exists()).toBe(false);
		} finally {
			salida.restore();
		}
	});

	test('sin resultados muestra error', async () => {
		fetchStub = stubFetch([jsonResponse(geocodingResponse([]))]);
		const state = makeState();
		const salida = captureConsole();
		try {
			await buscarYAgregar(fakePrompt(['NoExiste']), state);
			expect(salida.text()).toContain('No se encontró la ciudad "NoExiste"');
			expect(state.ciudades).toEqual([]);
		} finally {
			salida.restore();
		}
	});

	test('si la api falla muestra el error', async () => {
		fetchStub = stubFetch([jsonResponse({}, 500)]);
		const state = makeState();
		const salida = captureConsole();
		try {
			await buscarYAgregar(fakePrompt(['Ottawa']), state);
			expect(salida.text()).toContain('Error al buscar la ciudad');
			expect(salida.text()).toContain('Error en geocoding: 500');
			expect(state.ciudades).toEqual([]);
		} finally {
			salida.restore();
		}
	});
});
