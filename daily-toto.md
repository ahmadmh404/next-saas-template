# Tasks

## 17 / 2 /2026

1. AppSidebar Parts:
   1.1. if missing user related parts search them in the ai powered app.✅
   1.2. if missing queries or UI related to organization open organization branch and start developing in it.✅

2. Sidebar organization switcher.
   2.1. create the query and type for the organization switcher data. ✅
   2.2. add the type to the organization item. ✅
   2.3. pass the current organization id to this component. ✅
   2.4. create the mutation to update the active organization id. ✅
   2.5. create the dropdown menu component for the switching. ✅
   2.6. the sidebar top header is gonna show an organization item. ✅
   2.7. use the AsyncIf component to render either static, organization settings or switcher based on the isSuperAdmin flag. ✅
   2.8 There was no need for AsyncIf component, I used the normal if on the current role of the user. ✅

## 19 - 2 - 2026

## Todo:

1. Reproduce this 'no active organization' error. ✅
2. Learn more about it's list all what you know in this file. ✅
   2.1. The error comes for sure from te better auth and almost sure it's from the auth.
   2.2. the error was from the useCurrentRole because it's accessing the organization plugin o get the user role in his active organization, and there is no active organization.

3. think of a way to fix it.
4. Steps suggested
   4.1. Test the redirection of the user after the session is created if no activeOrg is found.
   4.2. if worked move the session extension to the after block.
   4.3. create /organization/new

5. Experiment results: ✅
   5.1. The experiment didn't work... let's find out the reason..
   5.2. Another approach is within the main layout..
   5.3. No this is going to be like hell mode for the processor (repeated loop back and forth.)
   Instead let's use the home page or think about proxy with additional setup later.
   5.4. Didn't work either.. no choice left.. we have to use the parallel route and push the active organization id check in the sidebar/page not the main layout.

6. Test parallel route solution..
   6.1. create a sidebar/page component ✅
   6.2. extract the sidebar from the main layout and add it properly in the layout.
   6.2.1. We found that we need to refactor the sidebar tot the sma original shape to make the work smoother (In execution process) .

   6.3. create a \_shred folder in the @sidebar directory to host the components of this parallel route.
   6.4. find the main page specific content and comment it..
   6.5. build the @sidebar/page and keep it simple. remember the purpose is just to test if it's gonna work.

7. Refactor the sidebar.

✅ 7.1. Start with moving the usual sidebar structure to the app-sidebar-view.tsx file and if it seems complex move it to the app-sidebar.tsx then rebuild it then move it to the app-sidebar-view.
7.2. Extract the content of the main page sidebar to it's component in hte @sidebar/\_shared/MainPageSidebar.
6.3. Refactor the MainLayout with the new approach of the sidebar design.

8. Add

## Todo (Urgent):

- Have a look on the auth button and auth status.

## Take in mind:

- Build an app with v0 to handle this tasks and sub tasks for my app development. ✅
