from django.contrib.auth.models import User
from django.views.generic import DetailView, View
from django.contrib.auth.mixins import LoginRequiredMixin
from django.http import JsonResponse, HttpResponseBadRequest
from feed.models import Post
from followers.models import Follower
from .forms import UserUpdateForm 
from django.shortcuts import render, redirect
from django.contrib import messages

class ProfileDetailView(DetailView):
    http_method_names = ["get"]
    template_name = "profiles/detail.html"
    model = User
    context_object_name = "user"
    slug_field = "username"
    slug_url_kwarg = "username"

    def get_context_data(self, **kwargs):
        user = self.get_object()
        context =  super().get_context_data(**kwargs)
        context['total_posts'] = Post.objects.filter(author = user).count()
        context['total_followers'] = Follower.objects.filter(following=user).count()
        context['full_name'] = f"{self.object.first_name} {self.object.last_name}".strip()

        if self.request.user.is_authenticated:
            is_following = Follower.objects.filter(followed_by=self.request.user, following=user).exists()
        else:
            is_following = False
            
        context['is_following'] = is_following
        return context
    

class FollowView(LoginRequiredMixin, View):
    http_method_names = ["post"]

    def post(self, request, *args, **kwargs):
        data = request.POST.dict()

        if "action" not in data or "username" not in data:
            return HttpResponseBadRequest("Missing data")
        
        try: 
            other_user = User.objects.get(username=data['username'])
        except User.DoesNotExist:
            return HttpResponseBadRequest("Missing user")
        
        if data['action'] == "follow":
            # follow
            follower, created = Follower.objects.get_or_create(
                followed_by = request.user,
                following = other_user
            )
        else:
            #unfollow
            try:
                follower = Follower.objects.get(
                    followed_by = request.user,
                    following = other_user
                )
            except Follower.DoesNotExist:
                follower = none
            
            if follower:
                follower.delete()


        return JsonResponse({
            'success': True,
            'wording': "Unfollow" if data['action'] == "follow" else "Follow",
    
        })
    

class ProfileEditView(LoginRequiredMixin, View):
    http_method_names = ["get", "post"]
    template_name = "profiles/edit.html"

    def get(self, request, *args, **kwargs):
        # Prefill the form with the current user's data
        form = UserUpdateForm(instance=request.user)
        return render(request, self.template_name, {'form': form})

    def post(self, request, *args, **kwargs):
        form = UserUpdateForm(request.POST, instance=request.user)
        if form.is_valid():
            form.save()
            messages.success(request, 'Your profile has been updated successfully!')
            return redirect('profiles:detail', username=request.user.username)
        
        # If the form is invalid, render the page again with errors
        return render(request, self.template_name, {'form': form})