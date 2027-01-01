import { beforeEach, describe, expect, it } from 'vitest';
import { NAV_GROUPS, activeGroup, adminSection, currentItem, isEditor, readNavPrefs, writeNavPrefs } from './navigation';
import { shortPrice } from './domain/opportunity';
import { displayName, initials, inviteResult, userErrorMessage, userFromRow, userStatus } from './users/usersApi';

describe('admin navigation', () => {
  it('maps routes to their group, which opens automatically', () => {
    expect(adminSection('/en/admin')).toBe('/');
    expect(adminSection('/nl/admin/content/home/')).toBe('/content/home');
    expect(activeGroup('/')).toBeNull();
    expect(activeGroup('/content/about')).toBe('content');
    expect(activeGroup('/notes/abc')).toBe('notes');
    expect(activeGroup('/opportunities/123')).toBe('opportunities');
    expect(activeGroup('/private')).toBe('private');
    expect(activeGroup('/users')).toBe('settings');
    expect(activeGroup('/enquiries')).toBe('enquiries');
    expect(activeGroup('/settings/account')).toBe('settings');
  });

  it('marks the current entry of an open group', () => {
    expect(currentItem('/content')).toBe('pages');
    expect(currentItem('/content/home')).toBe('home');
    expect(currentItem('/users')).toBeNull();
    expect(currentItem('/opportunities')).toBeNull();
    expect(currentItem('/')).toBeNull();
  });

  it('puts people first and every page within one or two clicks', () => {
    const labels = NAV_GROUPS.map((group) => [group.label, group.items.map((item) => item.label)]);
    expect(labels).toEqual([
      ['Enquiries', []],
      ['Opportunities', []],
      ['Green Hill Private', []],
      ['Notes', []],
      ['Website pages', ['All pages', 'Homepage', 'About Reece', 'Why Lombok', 'Buying in Lombok', 'Private page', 'Opportunities page', 'Notes page', 'Enquiry page', 'Menu & footer']],
      ['Settings', []],
    ]);
  });

  it('hides the phone bar only where an editor has its own', () => {
    expect(['/opportunities/new', '/notes/1', '/content/home', '/settings/site'].every(isEditor)).toBe(true);
    expect(['/', '/opportunities', '/notes', '/content', '/enquiries', '/users', '/settings', '/settings/account'].some(isEditor)).toBe(false);
  });

  describe('preferences', () => {
    beforeEach(() => localStorage.clear());

    it('remembers open groups and the collapsed rail, and ignores anything else', () => {
      expect(readNavPrefs()).toEqual({ groups: {}, collapsed: false });
      writeNavPrefs({ groups: { content: true, settings: false }, collapsed: true });
      expect(readNavPrefs()).toEqual({ groups: { content: true, settings: false }, collapsed: true });
      localStorage.setItem('gh-admin-nav', JSON.stringify({ groups: { content: 'yes', admin: true }, collapsed: 1, isAdmin: true }));
      expect(readNavPrefs()).toEqual({ groups: {}, collapsed: false });
      localStorage.setItem('gh-admin-nav', '{not json');
      expect(readNavPrefs()).toEqual({ groups: {}, collapsed: false });
    });
  });
});

describe('users & admins helpers', () => {
  const row = {
    id: 'u1',
    email: 'reeceygreen88@gmail.com',
    full_name: null,
    preferred_language: null,
    is_admin: true,
    is_self: false,
    created_at: '2026-09-26T09:09:12Z',
    last_sign_in_at: null,
    email_confirmed_at: '2026-09-26T09:09:12Z',
    invited_at: null,
  };

  it('shows only states the data can tell apart', () => {
    expect(userStatus(userFromRow(row))).toBe('active');
    expect(userStatus(userFromRow({ ...row, invited_at: '2026-09-27T00:00:00Z', email_confirmed_at: null }))).toBe('invited');
    expect(userStatus(userFromRow({ ...row, is_admin: false }))).toBe('no-access');
  });

  it('names people by their name, or their email when none is set', () => {
    const reece = userFromRow(row);
    expect(displayName(reece)).toBe('reeceygreen88@gmail.com');
    expect(initials(reece)).toBe('RE');
    expect(initials({ fullName: 'Firman Maulana', email: 'x@y.z' })).toBe('FM');
    expect(initials({ fullName: '', email: 'firman.maulana@gmail.com' })).toBe('FM');
  });

  it('turns database and invitation outcomes into calm, honest sentences', () => {
    expect(userErrorMessage({ message: 'gh:last_admin' })).toMatch(/at least one admin/);
    expect(userErrorMessage({ message: 'gh:self_access' })).toMatch(/your own admin access/);
    expect(userErrorMessage({ code: 'PGRST202', message: 'Could not find the function public.admin_list_users' })).toMatch(/isn’t switched on yet/);
    expect(userErrorMessage({ message: 'syntax error at or near' })).toMatch(/Something went wrong/);
    expect(inviteResult('invited')).toMatchObject({ ok: true });
    expect(inviteResult('access_granted')).toMatchObject({ ok: true, message: expect.stringMatching(/already has an account/) });
    expect(inviteResult('already_admin')).toMatchObject({ ok: false, message: 'Already an admin.' });
    expect(inviteResult('email_unavailable')).toMatchObject({ ok: false, message: expect.stringMatching(/SMTP/) });
    expect(inviteResult('not_deployed').message).toMatch(/hasn’t been deployed/);
    expect(inviteResult('something-new')).toMatchObject({ ok: false });
  });
});

describe('prices in lists', () => {
  const price = { priceOnRequest: false, priceAmount: 2_400_000_000, priceAmountMax: 6_800_000_000, priceCurrency: 'IDR' as const };
  it('are short and keep their meaning', () => {
    expect(shortPrice({ ...price, priceDisplay: 'exact' })).toBe('IDR 2.4 bn');
    expect(shortPrice({ ...price, priceDisplay: 'from' })).toBe('From IDR 2.4 bn');
    expect(shortPrice({ ...price, priceDisplay: 'range' })).toBe('IDR 2.4 bn to 6.8 bn');
    expect(shortPrice({ ...price, priceOnRequest: true, priceDisplay: 'exact' })).toBe('On request');
    expect(shortPrice({ ...price, priceAmount: null, priceDisplay: 'exact' })).toBe('');
  });
});
